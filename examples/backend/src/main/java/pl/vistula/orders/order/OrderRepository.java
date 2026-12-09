package pl.vistula.orders.order;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    @EntityGraph(attributePaths = "customer")
    List<CustomerOrder> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = "customer")
    List<CustomerOrder> findByCustomerIdOrderByIdAsc(Long customerId);

    @EntityGraph(attributePaths = "customer")
    List<CustomerOrder> findByStatusOrderByIdAsc(OrderStatus status);

    @EntityGraph(attributePaths = "customer")
    List<CustomerOrder> findByCustomerIdAndStatusOrderByIdAsc(Long customerId, OrderStatus status);

    long countByCustomerId(Long customerId);
}
