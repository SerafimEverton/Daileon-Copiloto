package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.dto.WorkOrderResponse;
import com.example.daileoncopiloto.entity.Equipment;
import com.example.daileoncopiloto.entity.WorkOrder;
import com.example.daileoncopiloto.entity.WorkOrderPriority;
import com.example.daileoncopiloto.entity.WorkOrderStatus;
import com.example.daileoncopiloto.repository.WorkOrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WorkOrderObservationTest {
    @Mock private WorkOrderRepository workOrders;
    @Mock private EquipmentService equipmentService;
    @InjectMocks private WorkOrderService service;

    @Test
    void addingObservationDoesNotChangeOrderStatus() {
        Equipment equipment = mock(Equipment.class);
        when(equipment.getId()).thenReturn(4L);
        when(equipment.getAssetTag()).thenReturn("EQ-4");
        when(equipment.getName()).thenReturn("Equipamento de teste");

        WorkOrder order = new WorkOrder(equipment, null, "Descrição de teste", WorkOrderPriority.NORMAL);
        order.setStatus(WorkOrderStatus.WAITING_PARTS);
        when(workOrders.findById(4L)).thenReturn(Optional.of(order));
        when(workOrders.save(any(WorkOrder.class))).thenAnswer(invocation -> invocation.getArgument(0));

        WorkOrderResponse response = service.addObservation(4L, "Peça em transporte");

        assertEquals(WorkOrderStatus.WAITING_PARTS, response.status());
        assertEquals(1, response.events().size());
        assertEquals(WorkOrderStatus.WAITING_PARTS, response.events().get(0).fromStatus());
        assertEquals(WorkOrderStatus.WAITING_PARTS, response.events().get(0).toStatus());
        assertEquals("Peça em transporte", response.events().get(0).note());
    }
}
