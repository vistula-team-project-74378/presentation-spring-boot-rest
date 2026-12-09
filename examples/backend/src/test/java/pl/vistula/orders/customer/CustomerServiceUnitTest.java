package pl.vistula.orders.customer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pl.vistula.orders.order.OrderRepository;

@ExtendWith(MockitoExtension.class)
class CustomerServiceUnitTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private OrderRepository orderRepository;

    private CustomerService customerService;

    @BeforeEach
    void setUp() {
        customerService = new CustomerService(customerRepository, orderRepository);
    }

    @Test
    void rejectsDuplicateEmailBeforeInsert() {
        CustomerRequest request = new CustomerRequest("Anna", "Nowak", "anna@example.com");
        when(customerRepository.existsByEmailIgnoreCase("anna@example.com")).thenReturn(true);

        assertThatThrownBy(() -> customerService.create(request))
                .isInstanceOf(DuplicateEmailException.class)
                .hasMessageContaining("anna@example.com");
    }

    @Test
    void throwsNotFoundWhenCustomerMissing() {
        when(customerRepository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> customerService.findById(404L))
                .isInstanceOf(CustomerNotFoundException.class);
        verify(customerRepository).findById(404L);
    }

    @Test
    void trimsInputBeforeDuplicateCheck() {
        CustomerRequest request = new CustomerRequest("  Jan  ", "  Kowal  ", "  jan@example.com  ");
        when(customerRepository.existsByEmailIgnoreCase("jan@example.com")).thenReturn(true);

        assertThatThrownBy(() -> customerService.create(request))
                .isInstanceOf(DuplicateEmailException.class);
        assertThat(request.email().trim()).isEqualTo("jan@example.com");
    }
}
