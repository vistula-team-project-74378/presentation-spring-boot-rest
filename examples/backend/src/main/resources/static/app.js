const state = {
    customers: [],
    orders: []
};

const els = {
    metaBadge: document.getElementById("meta-badge"),
    metricCustomers: document.getElementById("metric-customers"),
    metricOrders: document.getElementById("metric-orders"),
    metricRevenue: document.getElementById("metric-revenue"),
    httpTrace: document.getElementById("http-trace"),
    statusBanner: document.getElementById("status-banner"),
    customerForm: document.getElementById("customer-form"),
    customerId: document.getElementById("customer-id"),
    customerFirstName: document.getElementById("customer-first-name"),
    customerLastName: document.getElementById("customer-last-name"),
    customerEmail: document.getElementById("customer-email"),
    customerSubmit: document.getElementById("customer-submit"),
    customerCancel: document.getElementById("customer-cancel"),
    customerSearch: document.getElementById("customer-search"),
    customerSearchBtn: document.getElementById("customer-search-btn"),
    customerResetBtn: document.getElementById("customer-reset-btn"),
    customersList: document.getElementById("customers-list"),
    orderForm: document.getElementById("order-form"),
    orderCustomerSelect: document.getElementById("order-customer-select"),
    orderProduct: document.getElementById("order-product"),
    orderQuantity: document.getElementById("order-quantity"),
    orderPrice: document.getElementById("order-price"),
    orderFilterCustomer: document.getElementById("order-filter-customer"),
    orderFilterStatus: document.getElementById("order-filter-status"),
    orderFilterBtn: document.getElementById("order-filter-btn"),
    ordersList: document.getElementById("orders-list")
};

function showStatus(message, isError = false) {
    els.statusBanner.textContent = message;
    els.statusBanner.className = `status-banner ${isError ? "is-error" : "is-success"}`;
    els.statusBanner.hidden = false;
}

async function apiRequest(path, options = {}) {
    const method = options.method || "GET";
    const started = performance.now();
    const response = await fetch(path, {
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        ...options
    });
    const elapsedMs = Math.round(performance.now() - started);
    els.httpTrace.textContent = `${method} ${path} -> ${response.status} (${elapsedMs} ms)`;

    if (response.status === 204) {
        return null;
    }

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
        const detail = payload?.fieldErrors
            ? Object.entries(payload.fieldErrors).map(([k, v]) => `${k}: ${v}`).join("; ")
            : payload?.message || `HTTP ${response.status}`;
        throw new Error(detail);
    }
    return payload;
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;");
}

function formatMoney(amount) {
    return `${Number(amount || 0).toFixed(2)} PLN`;
}

function renderMetrics() {
    els.metricCustomers.textContent = String(state.customers.length);
    els.metricOrders.textContent = String(state.orders.length);
    const totalValue = state.orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    els.metricRevenue.textContent = formatMoney(totalValue);
}

function syncCustomerDropdowns() {
    const currentOrderCustomer = els.orderCustomerSelect.value;
    const currentFilterCustomer = els.orderFilterCustomer.value;

    els.orderCustomerSelect.innerHTML = state.customers.length
        ? state.customers.map(c =>
            `<option value="${c.id}">#${c.id} ${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</option>`
        ).join("")
        : `<option value="">No customers available</option>`;

    els.orderFilterCustomer.innerHTML = `<option value="">All customers</option>` +
        state.customers.map(c =>
            `<option value="${c.id}">#${c.id} ${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</option>`
        ).join("");

    if (currentOrderCustomer && state.customers.some(c => String(c.id) === currentOrderCustomer)) {
        els.orderCustomerSelect.value = currentOrderCustomer;
    }
    if (currentFilterCustomer && state.customers.some(c => String(c.id) === currentFilterCustomer)) {
        els.orderFilterCustomer.value = currentFilterCustomer;
    }
}

function renderCustomers() {
    if (!state.customers.length) {
        els.customersList.innerHTML = `<p class="empty-state">No customers match this filter.</p>`;
        return;
    }

    els.customersList.innerHTML = state.customers.map(c => `
        <article class="record-card">
            <div class="record-top">
                <h3 class="record-title">#${c.id} ${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</h3>
                <span class="badge badge-count">${c.orderCount} orders</span>
            </div>
            <p class="record-meta">${escapeHtml(c.email)}</p>
            <div class="record-actions">
                <button type="button" class="btn btn-ghost" data-action="filter-orders" data-id="${c.id}">View Orders</button>
                <button type="button" class="btn btn-ghost" data-action="edit-customer" data-id="${c.id}">Edit</button>
                <button type="button" class="btn btn-danger" data-action="delete-customer" data-id="${c.id}">Delete</button>
            </div>
        </article>
    `).join("");
}

function renderOrders() {
    if (!state.orders.length) {
        els.ordersList.innerHTML = `<p class="empty-state">No orders found for the selected filter.</p>`;
        return;
    }

    const statuses = ["PENDING", "PAID", "SHIPPED", "CANCELLED"];
    els.ordersList.innerHTML = state.orders.map(o => `
        <article class="record-card">
            <div class="record-top">
                <h3 class="record-title">#${o.id} ${escapeHtml(o.productName)}</h3>
                <span class="badge badge-${o.status}">${o.status}</span>
            </div>
            <p class="record-meta">Customer: ${escapeHtml(o.customerName)} (#${o.customerId})</p>
            <p class="record-money">${o.quantity} x ${formatMoney(o.unitPrice)} = ${formatMoney(o.totalAmount)}</p>
            <div class="record-actions">
                <label class="sr-only" for="status-${o.id}">Status for order ${o.id}</label>
                <select id="status-${o.id}" class="status-select" data-action="status-order" data-id="${o.id}">
                    ${statuses.map(st => `<option value="${st}" ${st === o.status ? "selected" : ""}>${st}</option>`).join("")}
                </select>
                <button type="button" class="btn btn-danger" data-action="delete-order" data-id="${o.id}">Delete</button>
            </div>
        </article>
    `).join("");
}

async function loadInfo() {
    try {
        const info = await apiRequest("/api/info");
        els.metaBadge.textContent = `Topic ${info.topicId} | Team ${info.teamStudentIds.join(" & ")} | v${info.version}`;
    } catch {
        // Keep static header fallback when /api/info is unreachable.
    }
}

async function loadCustomers() {
    const query = els.customerSearch.value.trim();
    const path = query ? `/api/customers?name=${encodeURIComponent(query)}` : "/api/customers";
    state.customers = await apiRequest(path);
    renderCustomers();
    syncCustomerDropdowns();
    renderMetrics();
}

async function loadOrders() {
    const params = new URLSearchParams();
    if (els.orderFilterCustomer.value) {
        params.set("customerId", els.orderFilterCustomer.value);
    }
    if (els.orderFilterStatus.value) {
        params.set("status", els.orderFilterStatus.value);
    }
    const path = params.toString() ? `/api/orders?${params.toString()}` : "/api/orders";
    state.orders = await apiRequest(path);
    renderOrders();
    renderMetrics();
}

function resetCustomerForm() {
    els.customerId.value = "";
    els.customerForm.reset();
    els.customerSubmit.textContent = "Add Customer";
    els.customerCancel.hidden = true;
}

els.customerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = {
        firstName: els.customerFirstName.value.trim(),
        lastName: els.customerLastName.value.trim(),
        email: els.customerEmail.value.trim()
    };
    const editId = els.customerId.value;
    try {
        if (editId) {
            await apiRequest(`/api/customers/${editId}`, { method: "PUT", body: JSON.stringify(payload) });
            showStatus(`Updated customer #${editId}.`);
        } else {
            const created = await apiRequest("/api/customers", { method: "POST", body: JSON.stringify(payload) });
            showStatus(`Created customer #${created.id}.`);
        }
        resetCustomerForm();
        await Promise.all([loadCustomers(), loadOrders()]);
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.customerCancel.addEventListener("click", resetCustomerForm);
els.customerSearchBtn.addEventListener("click", () => loadCustomers().catch(e => showStatus(e.message, true)));
els.customerResetBtn.addEventListener("click", () => {
    els.customerSearch.value = "";
    loadCustomers().catch(e => showStatus(e.message, true));
});

els.customersList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "filter-orders") {
        els.orderFilterCustomer.value = id;
        await loadOrders().catch(e => showStatus(e.message, true));
        return;
    }

    if (action === "edit-customer") {
        const customer = state.customers.find(c => String(c.id) === id);
        if (!customer) return;
        els.customerId.value = String(customer.id);
        els.customerFirstName.value = customer.firstName;
        els.customerLastName.value = customer.lastName;
        els.customerEmail.value = customer.email;
        els.customerSubmit.textContent = "Save Changes";
        els.customerCancel.hidden = false;
        els.customerFirstName.focus();
        return;
    }

    if (action === "delete-customer") {
        try {
            await apiRequest(`/api/customers/${id}`, { method: "DELETE" });
            showStatus(`Deleted customer #${id} and cascaded child orders.`);
            if (els.orderFilterCustomer.value === id) {
                els.orderFilterCustomer.value = "";
            }
            await Promise.all([loadCustomers(), loadOrders()]);
        } catch (err) {
            showStatus(err.message, true);
        }
    }
});

els.orderForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = {
        customerId: Number(els.orderCustomerSelect.value),
        productName: els.orderProduct.value.trim(),
        quantity: Number(els.orderQuantity.value),
        unitPrice: Number(els.orderPrice.value)
    };
    try {
        const created = await apiRequest("/api/orders", { method: "POST", body: JSON.stringify(payload) });
        showStatus(`Placed order #${created.id} (${formatMoney(created.totalAmount)}).`);
        els.orderProduct.value = "";
        els.orderQuantity.value = "1";
        await Promise.all([loadCustomers(), loadOrders()]);
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.orderFilterBtn.addEventListener("click", () => loadOrders().catch(e => showStatus(e.message, true)));

els.ordersList.addEventListener("change", async (event) => {
    const select = event.target.closest("select[data-action='status-order']");
    if (!select) return;
    try {
        await apiRequest(`/api/orders/${select.dataset.id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status: select.value })
        });
        showStatus(`Order #${select.dataset.id} status changed to ${select.value}.`);
        await loadOrders();
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.ordersList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action='delete-order']");
    if (!button) return;
    try {
        await apiRequest(`/api/orders/${button.dataset.id}`, { method: "DELETE" });
        showStatus(`Deleted order #${button.dataset.id}.`);
        await Promise.all([loadCustomers(), loadOrders()]);
    } catch (err) {
        showStatus(err.message, true);
    }
});

(async function init() {
    try {
        await loadInfo();
        await Promise.all([loadCustomers(), loadOrders()]);
    } catch (err) {
        showStatus(`Failed to load initial data: ${err.message}`, true);
    }
})();
