package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.dto.WorkOrderCreateRequest;
import com.example.daileoncopiloto.dto.WorkOrderResponse;
import com.example.daileoncopiloto.entity.Equipment;
import com.example.daileoncopiloto.entity.WorkOrder;
import com.example.daileoncopiloto.entity.WorkOrderEvent;
import com.example.daileoncopiloto.entity.WorkOrderPriority;
import com.example.daileoncopiloto.entity.WorkOrderStatus;
import com.example.daileoncopiloto.repository.WorkOrderRepository;
import com.example.daileoncopiloto.repository.WorkOrderEventRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.stream.Stream;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WorkOrderServiceTest {
    @Mock
    private WorkOrderRepository workOrders;

    @Mock
    private WorkOrderEventRepository workOrderEvents;

    @Mock
    private EquipmentService equipmentService;

    @InjectMocks
    private WorkOrderService service;

    private final Equipment equipment = new Equipment(
            "EQ-TEST-01", "Bomba de infusão", "Fabricante", "Modelo", "SN-TEST-01", "UTI");

    @Test
    void createsWorkOrderWithTrimmedTitleAndOpeningEvent() {
        when(equipmentService.findEquipment(1L)).thenReturn(equipment);
        when(workOrders.save(any(WorkOrder.class))).thenAnswer(invocation -> invocation.getArgument(0));

        WorkOrderResponse response = service.create(new WorkOrderCreateRequest(
                1L, "  Manutenção preventiva  ", "  Inspecionar o equipamento  ", WorkOrderPriority.HIGH));

        assertEquals("Manutenção preventiva", response.title());
        assertEquals("Inspecionar o equipamento", response.description());
        assertEquals(WorkOrderStatus.OPEN, response.status());
        assertEquals(WorkOrderPriority.HIGH, response.priority());
        assertEquals(1, response.events().size());
        assertEquals(WorkOrderStatus.OPEN, response.events().get(0).toStatus());
        assertEquals("OS aberta", response.events().get(0).note());
    }

    @Test
void returnsExistingObservationWhenIdempotencyKeyIsRepeated() {
    UUID requestId = UUID.randomUUID();
    WorkOrder order = existingOrder(WorkOrderStatus.OPEN);
    WorkOrderEvent event = new WorkOrderEvent(
            WorkOrderStatus.OPEN,
            WorkOrderStatus.OPEN,
            "Vibração observada",
            requestId);
    order.addEvent(event);

    when(workOrderEvents.findByClientRequestId(requestId)).thenReturn(Optional.of(event));

    WorkOrderResponse response = service.addObservation(
            42L,
            "  Vibração observada  ",
            requestId);

    assertEquals(42L, response.id());
    assertEquals(2, response.events().size());
    verify(workOrders, never()).save(any(WorkOrder.class));
    verify(workOrders, never()).findById(42L);
}

    @Test
    void createsWorkOrderWithoutTitleWhenTitleIsBlank() {
        when(equipmentService.findEquipment(1L)).thenReturn(equipment);
        when(workOrders.save(any(WorkOrder.class))).thenAnswer(invocation -> invocation.getArgument(0));

        WorkOrderResponse response = service.create(new WorkOrderCreateRequest(
                1L, "   ", "Verificar equipamento", null));

        assertNull(response.title());
        assertEquals(WorkOrderPriority.NORMAL, response.priority());
        assertEquals(WorkOrderStatus.OPEN, response.status());
        assertEquals(1, response.events().size());
    }

    @ParameterizedTest
    @MethodSource("allowedTransitions")
    void recordsAllowedTransitionAndRefreshesUpdatedAt(WorkOrderStatus from, WorkOrderStatus to) {
        WorkOrder order = existingOrder(from);
        LocalDateTime previousUpdatedAt = order.getUpdatedAt();
        when(workOrders.findById(42L)).thenReturn(Optional.of(order));
        when(workOrders.save(any(WorkOrder.class))).thenAnswer(invocation -> invocation.getArgument(0));

        WorkOrderResponse response = service.changeStatus(42L, to, "  Peça inspecionada  ");

        assertEquals(to, response.status());
        assertTrue(response.updatedAt().isAfter(previousUpdatedAt), "updatedAt deve avançar na mudança de status");
        assertEquals(2, response.events().size());
        assertEquals(from, response.events().get(1).fromStatus());
        assertEquals(to, response.events().get(1).toStatus());
        assertEquals("Peça inspecionada", response.events().get(1).note());
    }

    @Test
    void rejectsTransitionToTheCurrentStatus() {
        WorkOrder order = existingOrder(WorkOrderStatus.OPEN);
        when(workOrders.findById(42L)).thenReturn(Optional.of(order));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.changeStatus(42L, WorkOrderStatus.OPEN, null));

        assertEquals(400, exception.getStatusCode().value());
        assertEquals(WorkOrderStatus.OPEN, order.getStatus());
        assertEquals(1, order.getEvents().size());
    }

    @Test
    void rejectsAnUnpermittedTransitionWithoutChangingTheOrder() {
        WorkOrder order = existingOrder(WorkOrderStatus.OPEN);
        when(workOrders.findById(42L)).thenReturn(Optional.of(order));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.changeStatus(42L, WorkOrderStatus.COMPLETED, null));

        assertEquals(409, exception.getStatusCode().value());
        assertEquals(WorkOrderStatus.OPEN, order.getStatus());
        assertEquals(1, order.getEvents().size());
    }

    @Test
    void returnsExistingWorkOrderWhenIdempotencyKeyIsRepeated() {
        UUID requestId = UUID.randomUUID();
        WorkOrder existing = existingOrder(WorkOrderStatus.OPEN);
        when(workOrders.findByClientRequestId(requestId)).thenReturn(Optional.of(existing));

        WorkOrderResponse response = service.create(
                new WorkOrderCreateRequest(
                        1L, "Manutenção", "Verificar equipamento", WorkOrderPriority.NORMAL),
                requestId);

        assertEquals(42L, response.id());
        verify(workOrders, never()).save(any(WorkOrder.class));
    }

    private WorkOrder existingOrder(WorkOrderStatus status) {
        WorkOrder order = new WorkOrder(equipment, "Manutenção", "Descrição de teste", WorkOrderPriority.NORMAL);
        ReflectionTestUtils.setField(order, "id", 42L);
        order.setStatus(status);
        order.addEvent(new WorkOrderEvent(null, status, "OS aberta"));
        ReflectionTestUtils.setField(order, "updatedAt", LocalDateTime.now().minusMinutes(5));
        return order;
    }

    private static Stream<Arguments> allowedTransitions() {
        return Stream.of(
                Arguments.of(WorkOrderStatus.OPEN, WorkOrderStatus.IN_PROGRESS),
                Arguments.of(WorkOrderStatus.OPEN, WorkOrderStatus.CANCELLED),
                Arguments.of(WorkOrderStatus.IN_PROGRESS, WorkOrderStatus.WAITING_PARTS),
                Arguments.of(WorkOrderStatus.IN_PROGRESS, WorkOrderStatus.COMPLETED),
                Arguments.of(WorkOrderStatus.IN_PROGRESS, WorkOrderStatus.CANCELLED),
                Arguments.of(WorkOrderStatus.WAITING_PARTS, WorkOrderStatus.IN_PROGRESS),
                Arguments.of(WorkOrderStatus.WAITING_PARTS, WorkOrderStatus.CANCELLED));
    }
}
