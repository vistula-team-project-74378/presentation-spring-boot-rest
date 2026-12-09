package pl.vistula.orders.order;

import java.math.BigDecimal;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.vistula.orders.customer.Customer;
import pl.vistula.orders.customer.CustomerService;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final CustomerService customerService;

    public OrderService(OrderRepository orderRepository, CustomerService customerService) {
        this.orderRepository = orderRepository;
        this.customerService = customerService;
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> findAll(Long customerId, OrderStatus status) {
        log.debug("Service findAll orders customerId={}, status={}", customerId, status);
        List<CustomerOrder> orders;
        if (customerId != null && status != null) {
            orders = orderRepository.findByCustomerIdAndStatusOrderByIdAsc(customerId, status);
        } else if (customerId != null) {
            orders = orderRepository.findByCustomerIdOrderByIdAsc(customerId);
        } else if (status != null) {
            orders = orderRepository.findByStatusOrderByIdAsc(status);
        } else {
            orders = orderRepository.findAllByOrderByIdAsc();
        }
        return orders.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse findById(Long id) {
        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id));
        return toResponse(order);
    }

    // Rolls back automatically if validation or persistence fails mid-transaction.
    @Transactional
    public OrderResponse placeOrder(OrderRequest request) {
        Customer customer = customerService.getEntityOrThrow(request.customerId());
        CustomerOrder order = new CustomerOrder(
                customer,
                request.productName().trim(),
                request.quantity(),
                request.unitPrice()
        );
        CustomerOrder saved = orderRepository.save(order);
        log.info("Placed order id={} for customerId={}", saved.getId(), customer.getId());
        return toResponse(saved);
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus status) {
        CustomerOrder existing = orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id));
        existing.setStatus(status);
        CustomerOrder saved = orderRepository.save(existing);
        log.info("Updated order id={} status={}", saved.getId(), status);
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new OrderNotFoundException(id);
        }
        orderRepository.deleteById(id);
        log.info("Deleted order id={}", id);
    }

    private OrderResponse toResponse(CustomerOrder order) {
        Customer customer = order.getCustomer();
        BigDecimal total = order.getUnitPrice().multiply(BigDecimal.valueOf(order.getQuantity()));
        return new OrderResponse(
                order.getId(),
                customer.getId(),
                customer.getFirstName() + " " + customer.getLastName(),
                order.getProductName(),
                order.getQuantity(),
                order.getUnitPrice(),
                total,
                order.getStatus(),
                order.getCreatedAt()
        );
    }
}
