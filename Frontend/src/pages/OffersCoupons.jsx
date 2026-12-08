import React, { useEffect, useRef, useState } from 'react';
import { initial } from '../data/offerCouponData.js';
import Navbar from '../components/Navbar.jsx';
import Dropdown from '../components/Dropdown.jsx';
import Pagination, { DEFAULT_ROWS_PER_PAGE } from '../components/Pagination.jsx';
import OfferAnalytics from './OfferAnalytics.jsx';
import '../style/OfferTable.css';
import '../style/OfferForm.css';
import '../style/Tabs.css';
import '../style/Filters.css';
import '../style/OffersCoupons.css';
import '../style/Toast.css';
import '../style/ConfirmDialog.css';

const createEmptyForm = () => ({
    title: '',
    code: '',
    type: 'Percentage',
    value: '',
    start: '',
    end: '',
    status: 'Active',
    description: ''
});

function formatDate(value, includeYear = true) {
    const options = {
        day: '2-digit',
        month: 'short'
    };
    if (includeYear) {
        options.year = 'numeric';
    }

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
        ...options
    });
}

function getPageFromHash() {
    return window.location.hash === '#offer-analytics' ? 'analytics' : 'validity';
}

const itemsStorageKey = 'offers-coupons.items.v1';
const EXPIRED_UPDATE_MESSAGE = 'This offer or coupon has expired.';
const PERCENTAGE_ERROR_MESSAGE = 'Discount percentage cannot exceed 100%.';

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function getTodayDateString() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}

function isExpired(endDate) {
    return isValidDate(endDate) && endDate < getTodayDateString();
}

function expireItems(items) {
    let changed = false;
    const nextItems = items.map(item => {
        if (item.status !== 'Inactive' && isExpired(item.end)) {
            changed = true;
            return { ...item, status: 'Inactive' };
        }
        return item;
    });

    return changed ? nextItems : items;
}

function validateOfferRecord(data) {
    if (!data || typeof data !== 'object' ||
        typeof data.title !== 'string' || typeof data.code !== 'string') {
        return 'Enter a valid title and code.';
    }
    if (!data.title.trim()) {
        return 'Enter a valid title.';
    }
    if (!data.code.trim()) {
        return 'Enter a valid code.';
    }
    if (!['Percentage', 'Flat Amount'].includes(data.type)) {
        return 'Select a valid discount type.';
    }
    if (!Number.isFinite(data.value) || data.value <= 0) {
        return 'Enter a valid discount value.';
    }
    if (data.type === 'Percentage' && data.value > 100) {
        return PERCENTAGE_ERROR_MESSAGE;
    }
    if (!isValidDate(data.start) || !isValidDate(data.end) || data.end < data.start) {
        return 'Expiry date must be on or after the start date.';
    }
    if (!['Active', 'Scheduled', 'Inactive'].includes(data.status)) {
        return 'Select a valid status.';
    }

    return '';
}

function isStoredItem(item) {
    return item !== null &&
        typeof item === 'object' &&
        (typeof item.id === 'string' || typeof item.id === 'number') &&
        (item.kind === 'Offers' || item.kind === 'Coupons') &&
        typeof item.title === 'string' &&
        typeof item.code === 'string' &&
        ['Percentage', 'Flat Amount'].includes(item.type) &&
        Number.isFinite(item.value) &&
        item.value > 0 &&
        (item.type !== 'Percentage' || item.value <= 100) &&
        isValidDate(item.start) &&
        isValidDate(item.end) &&
        item.end >= item.start &&
        ['Active', 'Scheduled', 'Inactive'].includes(item.status);
}

function loadStoredItems() {
    let serializedItems;

    try {
        serializedItems = window.localStorage.getItem(itemsStorageKey);
    } catch {
        return {
            items: initial,
            error: 'Browser storage is unavailable. Showing the default offers and coupons.'
        };
    }

    if (serializedItems === null) {
        return { items: initial, error: '' };
    }

    let savedItems;
    try {
        savedItems = JSON.parse(serializedItems);
    } catch {
        return {
            items: initial,
            error: 'Saved offers and coupons could not be read. Showing the default list.'
        };
    }

    if (!Array.isArray(savedItems) || !savedItems.every(isStoredItem)) {
        return {
            items: initial,
            error: 'Saved offers and coupons have an invalid format. Showing the default list.'
        };
    }

    return { items: savedItems, error: '' };
}

function persistItems(items) {
    try {
        window.localStorage.setItem(itemsStorageKey, JSON.stringify(items));
        return '';
    } catch {
        return 'Could not save changes in browser storage. Check that storage is available and try again.';
    }
}

export default function OffersCoupons() {
    const [storedItems] = useState(loadStoredItems);
    const [items, setItems] = useState(storedItems.items);
    const [tab, setTab] = useState('Offers');
    const [formTab, setFormTab] = useState('Offers');
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All Status');
    const [type, setType] = useState('All Types');
    const [toast, setToast] = useState(() => storedItems.error
        ? { type: 'error', message: storedItems.error }
        : null);
    const [form, setForm] = useState(createEmptyForm);
    const [advancedFieldsOpen, setAdvancedFieldsOpen] = useState(false);
    const discountValueError = form.type === 'Percentage' &&
        form.value !== '' &&
        Number.isFinite(Number(form.value)) &&
        Number(form.value) > 100
        ? PERCENTAGE_ERROR_MESSAGE
        : '';
    const [editingId, setEditingId] = useState(null);
    const [deleteConfirmation, setDeleteConfirmation] = useState(null);
    const deleteDialogRef = useRef(null);
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = DEFAULT_ROWS_PER_PAGE;
    const [activePage, setActivePage] = useState(getPageFromHash);

    useEffect(() => {
        const dialog = deleteDialogRef.current;
        if (deleteConfirmation && dialog && !dialog.open) {
            dialog.showModal();
        }
    }, [deleteConfirmation]);

    useEffect(() => {
        setCurrentPage(1);
    }, [tab, search, status, type]);

    useEffect(() => {
        if (!toast) {
            return undefined;
        }

        const timeout = window.setTimeout(() => setToast(null), 3500);
        return () => window.clearTimeout(timeout);
    }, [toast]);

    useEffect(() => {
        function syncPageFromHash() {
            setActivePage(getPageFromHash());
        }

        window.addEventListener('hashchange', syncPageFromHash);
        return () => window.removeEventListener('hashchange', syncPageFromHash);
    }, []);

    useEffect(() => {
        function updateExpiredItems() {
            const nextItems = expireItems(items);
            if (nextItems === items) {
                return;
            }

            const storageError = persistItems(nextItems);
            if (storageError) {
                showToast(storageError, 'error');
            }
            setItems(nextItems);
        }

        updateExpiredItems();
        const interval = window.setInterval(updateExpiredItems, 60_000);
        return () => window.clearInterval(interval);
    }, [items]);

    const filteredItems = items.filter(item =>
        item.kind === tab &&
        `${item.title} ${item.code}`.toLowerCase().includes(search.trim().toLowerCase()) &&
        (status === 'All Status' || item.status === status) &&
        (type === 'All Types' || item.type === type)
    );
    const totalPages = Math.max(1, Math.ceil(filteredItems.length / rowsPerPage));
    const page = Math.min(currentPage, totalPages);
    const paginatedItems = filteredItems.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage
    );

    function saveOffer(data) {
        const editingItem = items.find(item => item.id === editingId);
        if (editingItem && isExpired(editingItem.end)) {
            return EXPIRED_UPDATE_MESSAGE;
        }
        if (!data || typeof data !== 'object' ||
            typeof data.title !== 'string' || typeof data.code !== 'string') {
            return 'Enter a valid title and code.';
        }

        const code = formTab === 'Offers' && editingItem
            ? editingItem.code
            : data.code.trim() ||
                data.title.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);

        const validationError = validateOfferRecord({ ...data, code });
        if (validationError) {
            return validationError;
        }

        if (items.some(item =>
            item.id !== editingId && item.code.toUpperCase() === code.toUpperCase()
        )) {
            return 'This code already exists.';
        }

        const nextItem = {
            ...data,
            status: isExpired(data.end) ? 'Inactive' : data.status,
            code,
            id: editingItem ? editingItem.id : crypto.randomUUID(),
            kind: formTab
        };
        const nextItems = editingItem
            ? items.map(item => item.id === editingId ? nextItem : item)
            : [...items, nextItem];
        const storageError = persistItems(nextItems);
        if (storageError) {
            return storageError;
        }

        setItems(nextItems);
        setTab(formTab);
        setSearch('');
        setStatus('All Status');
        setType('All Types');
        setEditingId(null);
        setToast({
            type: 'success',
            message: `${formTab === 'Offers' ? 'Offer' : 'Coupon'} ${editingItem ? 'updated' : 'created'} successfully.`
        });
        return '';
    }

    function editItem(item) {
        setEditingId(item.id);
        setTab(item.kind);
        setFormTab(item.kind);
        setAdvancedFieldsOpen(item.kind === 'Coupons');
        setForm({
            title: item.title,
            code: item.code,
            type: item.type,
            value: String(item.value),
            start: item.start,
            end: item.end,
            status: item.status,
            description: item.description || ''
        });
        setToast(null);
    }

    function requestDeleteItem() {
        const itemToDelete = items.find(item => item.id === editingId);
        if (!itemToDelete) {
            showToast('The selected item could not be found.', 'error');
            return;
        }

        setDeleteConfirmation(itemToDelete);
    }

    function confirmDelete() {
        if (!deleteConfirmation) {
            return;
        }

        const itemToDelete = deleteConfirmation;
        const itemKind = itemToDelete.kind === 'Offers' ? 'offer' : 'coupon';
        const nextItems = items.filter(item => item.id !== itemToDelete.id);
        const storageError = persistItems(nextItems);
        setDeleteConfirmation(null);
        if (storageError) {
            showToast(storageError, 'error');
            return;
        }

        setItems(nextItems);
        setForm(createEmptyForm());
        setEditingId(null);
        showToast(`${itemKind === 'offer' ? 'Offer' : 'Coupon'} deleted successfully.`);
    }

    function showToast(message, type = 'success') {
        setToast({ type, message });
    }

    function updateFormValue(name, value) {
        setForm(previous => ({ ...previous, [name]: value }));
        setToast(currentToast => currentToast?.type === 'error' ? null : currentToast);
    }

    function updateForm(event) {
        const { name, value } = event.target;
        if (name === 'value' && value !== '' && !/^\d*\.?\d*$/.test(value)) {
            return;
        }
        updateFormValue(name, value);
    }

    function submitForm(event) {
        event.preventDefault();

        const editingItem = items.find(item => item.id === editingId);
        if (editingItem && isExpired(editingItem.end)) {
            window.alert(EXPIRED_UPDATE_MESSAGE);
            return;
        }

        if (!form.title.trim() || (formTab === 'Coupons' && !form.code.trim())) {
            if (formTab === 'Coupons' && !form.code.trim()) {
                setAdvancedFieldsOpen(true);
            }
            showToast('Enter a valid title and code.', 'error');
            return;
        }

        if (!form.value || !form.start || !form.end) {
            showToast('Complete all required fields.', 'error');
            return;
        }

        if (form.end < form.start) {
            showToast('Expiry date must be on or after the start date.', 'error');
            return;
        }

        const value = Number(form.value);
        if (!Number.isFinite(value) || value <= 0 ||
            (form.type === 'Percentage' && value > 100)) {
            showToast(
                form.type === 'Percentage' && value > 100
                    ? PERCENTAGE_ERROR_MESSAGE
                    : 'Enter a valid discount value.',
                'error'
            );
            return;
        }

        const error = saveOffer({ ...form, title: form.title.trim(), value });
        if (error) {
            if (error === EXPIRED_UPDATE_MESSAGE) {
                window.alert(error);
                return;
            }
            showToast(error, 'error');
            return;
        }

        setForm(createEmptyForm());
        setAdvancedFieldsOpen(formTab === 'Coupons');
    }

    return (
        <main className="page">
            <Navbar activePage={activePage} />

            {deleteConfirmation && (
                <dialog
                    ref={deleteDialogRef}
                    className="confirmation-dialog"
                    aria-labelledby="delete-dialog-title"
                    aria-describedby="delete-dialog-description"
                    onCancel={event => {
                        event.preventDefault();
                        setDeleteConfirmation(null);
                    }}
                    onClick={event => {
                        if (event.target === event.currentTarget) {
                            setDeleteConfirmation(null);
                        }
                    }}
                >
                    <div className="confirmation-dialog__heading">
                        <span className="confirmation-dialog__icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M12 8v5m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>
                        <div>
                            <p className="confirmation-dialog__eyebrow">Confirm deletion</p>
                            <h2 id="delete-dialog-title">
                                Delete this {deleteConfirmation.kind === 'Offers' ? 'offer' : 'coupon'}?
                            </h2>
                        </div>
                    </div>
                    <p id="delete-dialog-description" className="confirmation-dialog__message">
                        Are you sure you want to delete <strong>{deleteConfirmation.title}</strong>?
                        This action cannot be undone.
                    </p>
                    <div className="confirmation-dialog__actions">
                        <button
                            type="button"
                            className="confirmation-dialog__cancel"
                            autoFocus
                            onClick={() => setDeleteConfirmation(null)}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="confirmation-dialog__delete"
                            onClick={confirmDelete}
                        >
                            Delete
                        </button>
                    </div>
                </dialog>
            )}

            {activePage === 'validity' ? (
                <>
                    <section className="listing" id="validity" aria-label="Offers and coupons">
                <header>
                    <h1>Offers &amp; Coupons</h1>
                    <p>Create and manage discount offers and coupon codes for your customers</p>
                </header>

                <div className="listing-toolbar">
                    <nav className="tabs" aria-label="Listing type">
                        {['Offers', 'Coupons'].map(value => (
                            <button
                                type="button"
                                key={value}
                                aria-pressed={tab === value}
                                className={tab === value ? 'active' : ''}
                                onClick={() => {
                                    if (tab !== value) {
                                        setTab(value);
                                        setFormTab(value);
                                        setForm(createEmptyForm());
                                        setAdvancedFieldsOpen(value === 'Coupons');
                                        setEditingId(null);
                                        setToast(null);
                                    }
                                }}
                            >
                                {value}
                            </button>
                        ))}
                    </nav>

                    <div className="filters">
                        <input
                            type="search"
                            aria-label="Search by code or title"
                            placeholder="Search by code or title..."
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                        />
                        <details className="filter-disclosure">
                            <summary>Filters</summary>
                            <div className="filter-disclosure__content">
                                <Dropdown
                                    aria-label="Filter by status"
                                    value={status}
                                    options={['All Status', 'Active', 'Scheduled', 'Inactive']}
                                    onChange={setStatus}
                                />
                                <Dropdown
                                    aria-label="Filter by type"
                                    value={type}
                                    options={['All Types', 'Percentage', 'Flat Amount']}
                                    onChange={setType}
                                />
                            </div>
                        </details>
                    </div>
                </div>

                {toast && (
                    <div
                        className={`toast toast-${toast.type}`}
                        role={toast.type === 'error' ? 'alert' : 'status'}
                        aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
                        aria-atomic="true"
                    >
                        <span>{toast.message}</span>
                        <button
                            type="button"
                            className="toast-close"
                            aria-label="Dismiss notification"
                            onClick={() => setToast(null)}
                        >
                            &times;
                        </button>
                    </div>
                )}

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                {['Title/ code', 'Type', 'Discount', 'Validity', 'Status'].map(title => (
                                    <th scope="col" key={title}>{title}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedItems.map((item, index) => (
                                <tr
                                    key={`${page}-${rowsPerPage}-${item.id}`}
                                    className={`pagination-row${editingId === item.id ? ' is-editing' : ''}`}
                                    style={{ animationDelay: `${index * 35}ms` }}
                                    tabIndex={0}
                                    aria-label={`Edit ${item.kind === 'Offers' ? 'offer' : 'coupon'}: ${item.title}`}
                                    onClick={() => editItem(item)}
                                    onKeyDown={event => {
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            editItem(item);
                                        }
                                    }}
                                >
                                    <td>
                                        <strong>{item.title}</strong>
                                        <span className="code">{item.code}</span>
                                    </td>
                                    <td className={`type ${item.type === 'Flat Amount' ? 'flat-amount' : 'percentage'}`}>
                                        {item.type}
                                    </td>
                                    <td>{item.value}{item.type === 'Percentage' ? '%' : ''} OFF</td>
                                    <td className="dates">
                                        {formatDate(item.start, false)} – {formatDate(item.end)}
                                    </td>
                                    <td className={`status ${item.status.toLowerCase()}`}>
                                        {item.status}
                                    </td>
                                </tr>
                            ))}
                            {!filteredItems.length && (
                                <tr>
                                    <td colSpan="5" className="empty">
                                        No matching records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination
                    currentPage={page}
                    totalItems={filteredItems.length}
                    rowsPerPage={rowsPerPage}
                    onPageChange={setCurrentPage}
                />
                    </section>

                    <section
                        className="editor"
                        aria-label={editingId
                            ? `Update ${formTab === 'Offers' ? 'offer' : 'coupon'}`
                            : 'Create offer or coupon'}
                    >
                <header>
                    <h2>
                        {editingId
                            ? `Update ${formTab === 'Offers' ? 'Offer' : 'Coupon'}`
                            : 'Create Offer / Coupon'}
                    </h2>
                </header>

                <form onSubmit={submitForm} className="offer-form" noValidate>
                    <div className="fields">
                        <label>
                            Title<span className="required"> *</span>
                            <input
                                name="title"
                                value={form.title}
                                onChange={updateForm}
                                placeholder="Weekend Special"
                                required
                                maxLength={100}
                            />
                        </label>

                        <label>
                            Discount Value<span className="required"> *</span>
                            <input
                                name="value"
                                type="text"
                                inputMode="decimal"
                                pattern="[0-9]*\.?[0-9]*"
                                value={form.value}
                                onChange={updateForm}
                                placeholder="10"
                                required
                                aria-invalid={Boolean(discountValueError)}
                                aria-describedby={discountValueError ? 'discount-value-error' : undefined}
                            />
                            {discountValueError && (
                                <span id="discount-value-error" className="field-error" role="alert">
                                    {discountValueError}
                                </span>
                            )}
                        </label>

                        <div className="date-row">
                            <label>
                                Start<span className="required"> *</span>
                                <input
                                    name="start"
                                    type="date"
                                    value={form.start}
                                    onChange={updateForm}
                                    required
                                />
                            </label>
                            <label>
                                Expiry<span className="required"> *</span>
                                <input
                                    name="end"
                                    type="date"
                                    min={form.start || undefined}
                                    value={form.end}
                                    onChange={updateForm}
                                    required
                                />
                            </label>
                        </div>

                        <label>
                            Description <span className="optional">(optional)</span>
                            <textarea
                                className="description-input"
                                name="description"
                                value={form.description}
                                onChange={updateForm}
                                placeholder="Add offer or coupon details"
                                rows={4}
                                cols={50}
                            />
                        </label>

                        <details
                            className="advanced-fields"
                            open={advancedFieldsOpen}
                            onToggle={event => setAdvancedFieldsOpen(event.currentTarget.open)}
                        >
                            <summary>More settings</summary>
                            <div className="advanced-fields__content">
                                {formTab === 'Coupons' && (
                                    <label>
                                        Coupon Code<span className="required"> *</span>
                                        <input
                                            name="code"
                                            value={form.code}
                                            onChange={updateForm}
                                            placeholder="WKND10"
                                            required
                                            maxLength={30}
                                        />
                                    </label>
                                )}

                                <label>
                                    Type<span className="required"> *</span>
                                    <Dropdown
                                        aria-label="Type"
                                        value={form.type === 'Percentage' ? 'Percentage Discount' : form.type}
                                        options={['Percentage Discount', 'Flat Amount']}
                                        onChange={value => updateFormValue(
                                            'type',
                                            value === 'Percentage Discount' ? 'Percentage' : value
                                        )}
                                    />
                                </label>

                                <label className="status-field">
                                    Status<span className="required"> *</span>
                                    <Dropdown
                                        aria-label="Status"
                                        value={form.status}
                                        options={['Active', 'Scheduled', 'Inactive']}
                                        onChange={value => updateFormValue('status', value)}
                                    />
                                </label>

                            </div>
                        </details>

                    </div>

                    <div className={`actions${editingId ? ' has-delete' : ''}`}>
                        <button
                            type="button"
                            className="cancel"
                            onClick={() => {
                                setForm(createEmptyForm());
                                setEditingId(null);
                                setAdvancedFieldsOpen(formTab === 'Coupons');
                                showToast('Form cleared.', 'info');
                            }}
                        >
                            Cancel
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                className="delete"
                                onClick={requestDeleteItem}
                            >
                                Delete
                            </button>
                        )}
                        <button type="submit" className="save">
                            {editingId
                                ? 'Save changes'
                                : `Save ${formTab === 'Offers' ? 'offer' : 'coupon'}`}
                        </button>
                    </div>
                </form>
                    </section>
                </>
            ) : (
                <OfferAnalytics />
            )}
        </main>
    );
}
