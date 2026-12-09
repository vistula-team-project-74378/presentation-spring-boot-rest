package pl.vistula.orders.customer;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.vistula.orders.order.OrderRepository;

@Service
public class CustomerService {

    private static final Logger log = LoggerFactory.getLogger(CustomerService.class);

    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;

    public CustomerService(CustomerRepository customerRepository, OrderRepository orderRepository) {
        this.customerRepository = customerRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> findAll(String nameFilter) {
        log.debug("Service findAll customers nameFilter={}", nameFilter);
        List<Customer> customers = (nameFilter == null || nameFilter.isBlank())
                ? customerRepository.findAllByOrderByIdAsc()
                : customerRepository.searchByName(nameFilter.trim());
        return customers.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse findById(Long id) {
        log.debug("Service findById customer id={}", id);
        return toResponse(getEntityOrThrow(id));
    }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        String firstName = request.firstName().trim();
        String lastName = request.lastName().trim();
        String email = request.email().trim();

        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateEmailException(email);
        }

        Customer saved = customerRepository.save(new Customer(firstName, lastName, email));
        log.info("Created customer id={}", saved.getId());
        return toResponse(saved);
    }

    @Transactional
    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer existing = getEntityOrThrow(id);
        String firstName = request.firstName().trim();
        String lastName = request.lastName().trim();
        String email = request.email().trim();

        if (customerRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new DuplicateEmailException(email);
        }

        existing.setFirstName(firstName);
        existing.setLastName(lastName);
        existing.setEmail(email);
        Customer updated = customerRepository.save(existing);
        log.info("Updated customer id={}", updated.getId());
        return toResponse(updated);
    }

    @Transactional
    public void delete(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new CustomerNotFoundException(id);
        }
        customerRepository.deleteById(id);
        log.info("Deleted customer id={}", id);
    }

    public Customer getEntityOrThrow(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));
    }

    private CustomerResponse toResponse(Customer customer) {
        long orderCount = orderRepository.countByCustomerId(customer.getId());
        return new CustomerResponse(
                customer.getId(),
                customer.getFirstName(),
                customer.getLastName(),
                customer.getEmail(),
                customer.getCreatedAt(),
                orderCount
        );
    }
}
