package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.dto.ExternalMaintenanceRequest;
import com.example.daileoncopiloto.dto.ExternalMaintenanceResponse;
import com.example.daileoncopiloto.entity.ExternalMaintenance;
import com.example.daileoncopiloto.entity.WorkOrder;
import com.example.daileoncopiloto.repository.ExternalMaintenanceRepository;
import com.example.daileoncopiloto.repository.WorkOrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExternalMaintenanceServiceTest {
    @Mock
    private ExternalMaintenanceRepository maintenances;

    @Mock
    private WorkOrderRepository workOrders;

    @InjectMocks
    private ExternalMaintenanceService service;

    @Test
    void createsMaintenanceWithTodayWhenServiceDateIsMissing() {
        WorkOrder order = mock(WorkOrder.class);
        when(order.getId()).thenReturn(7L);
        when(workOrders.findById(7L)).thenReturn(Optional.of(order));
        when(maintenances.save(any(ExternalMaintenance.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        LocalDate today = LocalDate.now();
        ExternalMaintenanceRequest request = new ExternalMaintenanceRequest(
                "  Empresa Externa  ",
                "  Revisão do equipamento  ",
                "  Filtro substituído  ",
                null
        );

        ExternalMaintenanceResponse response = service.create(7L, request);

        ArgumentCaptor<ExternalMaintenance> captor =
                ArgumentCaptor.forClass(ExternalMaintenance.class);
        verify(maintenances).save(captor.capture());

        ExternalMaintenance saved = captor.getValue();
        assertEquals(7L, response.workOrderId());
        assertEquals(today, saved.getServiceDate());
        assertEquals("Empresa Externa", saved.getProviderName());
        assertEquals("Revisão do equipamento", saved.getServiceDescription());
        assertEquals("Filtro substituído", saved.getPartsDescription());
    }

    @Test
    void rejectsCreationWhenWorkOrderDoesNotExist() {
        when(workOrders.findById(404L)).thenReturn(Optional.empty());

        ExternalMaintenanceRequest request = new ExternalMaintenanceRequest(
                "Prestador",
                "Manutenção realizada",
                null,
                LocalDate.now()
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.create(404L, request)
        );

        assertEquals(404, exception.getStatusCode().value());
        verifyNoInteractions(maintenances);
    }
}