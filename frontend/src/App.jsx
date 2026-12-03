import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api/products'
const WASTE_API_URL = 'http://localhost:5000/api/waste'
const VENDOR_API_URL = 'http://localhost:5000/api/vendor'

const initialForm = {
  name: '',
  category: 'Vegetables',
  quantity: '',
  unit: 'kg',
  purchaseDate: '',
  shelfLife: '',
  price: '',
  minStock: '',
}

const initialWasteForm = {
  productName: '',
  quantity: '',
  reason: 'Spoiled',
}

const initialVendor = {
  vendorName: 'Vendor',
  businessName: '',
  phone: '',
  email: '',
  address: '',
}

function mapProduct(product) {
  return { ...product, id: product._id }
}

function mapWaste(record) {
  return { ...record, id: record._id }
}

function App() {
  const [products, setProducts] = useState([])
  const [wasteRecords, setWasteRecords] = useState([])
  const [vendor, setVendor] = useState(initialVendor)

  const [productsLoading, setProductsLoading] = useState(true)
  const [wasteLoading, setWasteLoading] = useState(true)
  const [vendorLoading, setVendorLoading] = useState(true)
  const [savingWaste, setSavingWaste] = useState(false)
  const [savingVendor, setSavingVendor] = useState(false)
  const [savingProduct, setSavingProduct] = useState(false)

  const [currentPage, setCurrentPage] = useState('dashboard')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [wasteForm, setWasteForm] = useState(initialWasteForm)
  const [inventoryFilter, setInventoryFilter] = useState('All')
  const [showExpiredPopup, setShowExpiredPopup] = useState(false)
  const [dismissedExpiredIds, setDismissedExpiredIds] = useState([])
  const [accountForm, setAccountForm] = useState(initialVendor)

  // Fetch all data from MongoDB when the application opens.
  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(API_URL)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch products.')
        }

        setProducts(data.map(mapProduct))
      } catch (error) {
        console.error('Products Fetch Error:', error)
        alert(`Unable to load products: ${error.message}`)
      } finally {
        setProductsLoading(false)
      }
    }

    async function fetchWasteRecords() {
      try {
        const response = await fetch(WASTE_API_URL)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch waste records.')
        }

        setWasteRecords(data.map(mapWaste))
      } catch (error) {
        console.error('Waste Fetch Error:', error)
        alert(`Unable to load waste records: ${error.message}`)
      } finally {
        setWasteLoading(false)
      }
    }

    async function fetchVendor() {
      try {
        const response = await fetch(VENDOR_API_URL)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch vendor details.')
        }

        const vendorData = { ...initialVendor, ...data }
        setVendor(vendorData)
        setAccountForm(vendorData)
      } catch (error) {
        console.error('Vendor Fetch Error:', error)
        alert(`Unable to load vendor details: ${error.message}`)
      } finally {
        setVendorLoading(false)
      }
    }

    fetchProducts()
    fetchWasteRecords()
    fetchVendor()
  }, [])

  function getLocalDate() {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  function formatDate(dateString) {
    if (!dateString) return '—'

    const date = new Date(`${dateString}T00:00:00`)

    if (Number.isNaN(date.getTime())) return dateString

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  function handleAddProduct() {
    setForm({ ...initialForm })
    setEditingId(null)
    setShowForm(true)
    setCurrentPage('inventory')
  }

  function handleEdit(product) {
    setForm({
      name: product.name,
      category: product.category,
      quantity: String(product.quantity),
      unit: product.unit,
      purchaseDate: product.purchaseDate,
      shelfLife: String(product.shelfLife),
      price: String(product.price),
      minStock: String(product.minStock),
    })

    setEditingId(product.id)
    setShowForm(true)
    setCurrentPage('inventory')
  }

  function handleCancel() {
    setForm({ ...initialForm })
    setEditingId(null)
    setShowForm(false)
  }

  // Add and update products in MongoDB.
  async function handleSubmit(event) {
    event.preventDefault()
    setSavingProduct(true)

    const productData = {
      ...form,
      name: form.name.trim(),
      quantity: Number(form.quantity),
      shelfLife: Number(form.shelfLife),
      price: Number(form.price),
      minStock: Number(form.minStock),
    }

    try {
      const response = await fetch(
        editingId !== null ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId !== null ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save product.')
      }

      const savedProduct = mapProduct(data)

      if (editingId !== null) {
        setProducts((previous) =>
          previous.map((product) =>
            product.id === editingId ? savedProduct : product
          )
        )
      } else {
        setProducts((previous) => [...previous, savedProduct])
      }

      handleCancel()

      alert(
        editingId !== null
          ? 'Product updated successfully.'
          : 'Product added successfully.'
      )
    } catch (error) {
      console.error('Save Product Error:', error)
      alert(error.message)
    } finally {
      setSavingProduct(false)
    }
  }

  // Delete products from MongoDB.
  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Delete ${product.name} from your inventory?`
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API_URL}/${product.id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete product.')
      }

      setProducts((previous) =>
        previous.filter((item) => item.id !== product.id)
      )

      if (editingId === product.id) handleCancel()

      alert('Product deleted successfully.')
    } catch (error) {
      console.error('Delete Product Error:', error)
      alert(error.message)
    }
  }

  // Expiry date = purchase date + shelf life.
  function getExpiryDate(product) {
    if (!product.purchaseDate || !product.shelfLife) return ''

    const date = new Date(`${product.purchaseDate}T00:00:00`)

    if (Number.isNaN(date.getTime())) return ''

    date.setDate(date.getDate() + Number(product.shelfLife))

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  function getDaysLeft(product) {
    const expiryDate = getExpiryDate(product)
    if (!expiryDate) return null

    const expiry = new Date(`${expiryDate}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return Math.ceil((expiry.getTime() - today.getTime()) / 86400000)
  }

  function isExpired(product) {
    return (
      Number(product.quantity) > 0 &&
      getDaysLeft(product) !== null &&
      getDaysLeft(product) < 0
    )
  }

  const expiredProducts = products.filter(isExpired)

  useEffect(() => {
    const unreviewed = expiredProducts.filter(
      (product) => !dismissedExpiredIds.includes(product.id)
    )

    if (unreviewed.length > 0) {
      setShowExpiredPopup(true)
    }
  }, [products, dismissedExpiredIds])

  const lowStockCount = products.filter(
    (product) =>
      Number(product.quantity) > 0 &&
      Number(product.quantity) <= Number(product.minStock)
  ).length

  const sellFirstProducts = products.filter((product) => {
    const daysLeft = getDaysLeft(product)

    return (
      Number(product.quantity) > 0 &&
      daysLeft !== null &&
      daysLeft <= 3
    )
  })

  const inventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.quantity) * Number(product.price),
    0
  )

  function getWasteLoss(record) {
    return Number(record.quantity || 0) * Number(record.price || 0)
  }

  const totalWasteLoss = wasteRecords.reduce(
    (total, record) => total + getWasteLoss(record),
    0
  )

  const wasteQuantityByUnit = wasteRecords.reduce((total, record) => {
    const unit = record.unit || 'units'
    total[unit] = (total[unit] || 0) + Number(record.quantity || 0)
    return total
  }, {})

  const wasteByReason = wasteRecords.reduce((total, record) => {
    const reason = record.reason || 'Other'
    total[reason] = (total[reason] || 0) + Number(record.quantity || 0)
    return total
  }, {})

  const totalWasteRecords = wasteRecords.length
  const currentMonthKey = getLocalDate().slice(0, 7)

  // Date on which waste was recorded.
  function getRecordedDate(record) {
    return (
      record.recordedDate ||
      record.wasteDate ||
      record.date ||
      ''
    )
  }

  // Monthly report uses expiry date for expired products.
  function getWasteDate(record) {
    return record.reason === 'Expired'
      ? (
          record.expiryDate ||
          record.wasteDate ||
          record.date ||
          record.recordedDate ||
          ''
        )
      : (
          record.wasteDate ||
          record.recordedDate ||
          record.date ||
          ''
        )
  }

  const currentMonthWasteRecords = wasteRecords.filter(
    (record) => getRecordedDate(record).slice(0, 7) === currentMonthKey
  )

  const currentMonthWasteQuantityByUnit =
    currentMonthWasteRecords.reduce((total, record) => {
      const unit = record.unit || 'units'
      total[unit] = (total[unit] || 0) + Number(record.quantity || 0)
      return total
    }, {})

  const currentMonthWasteLoss = currentMonthWasteRecords.reduce(
    (total, record) => total + getWasteLoss(record),
    0
  )

  const currentMonthWasteByReason = currentMonthWasteRecords.reduce(
    (total, record) => {
      const reason = record.reason || 'Other'
      total[reason] = (total[reason] || 0) + Number(record.quantity || 0)
      return total
    },
    {}
  )

  const monthlyWasteSummary = wasteRecords.reduce((total, record) => {
    const month = getWasteDate(record).slice(0, 7)
    if (!month) return total

    if (!total[month]) {
      total[month] = {
        loss: 0,
        records: 0,
        quantityByUnit: {},
      }
    }

    const quantity = Number(record.quantity || 0)
    const unit = record.unit || 'units'

    total[month].loss += getWasteLoss(record)
    total[month].records += 1
    total[month].quantityByUnit[unit] =
      (total[month].quantityByUnit[unit] || 0) + quantity

    return total
  }, {})

  const sortedMonthlyReports = Object.entries(monthlyWasteSummary)
    .sort(([monthA], [monthB]) => monthB.localeCompare(monthA))

  function handleWasteChange(event) {
    const { name, value } = event.target
    setWasteForm((previous) => ({ ...previous, [name]: value }))
  }

  function openWasteForm(product, reason = 'Expired') {
    setWasteForm({
      productName: String(product.id),
      quantity: String(product.quantity),
      reason,
    })

    setShowExpiredPopup(false)
    setCurrentPage('waste')
  }

  // Record waste in MongoDB and update product stock.
  async function handleRecordWaste(event) {
    event.preventDefault()

    const selectedProduct = products.find(
      (product) => String(product.id) === wasteForm.productName
    )

    const wastedQuantity = Number(wasteForm.quantity)

    if (!selectedProduct) {
      alert('Please select a valid product.')
      return
    }

    if (
      !Number.isFinite(wastedQuantity) ||
      wastedQuantity <= 0 ||
      wastedQuantity > Number(selectedProduct.quantity)
    ) {
      alert(
        'Wasted quantity must be greater than zero and cannot exceed available stock.'
      )
      return
    }

    setSavingWaste(true)

    const today = getLocalDate()
    const estimatedExpiryDate = getExpiryDate(selectedProduct)

    const expiryDate =
      wasteForm.reason === 'Expired' ? estimatedExpiryDate : ''

    const wasteData = {
      productId: selectedProduct.id,
      quantity: wastedQuantity,
      reason: wasteForm.reason,
      expiryDate,
      wasteDate: today,
      recordedDate: today,
    }

    try {
      const response = await fetch(WASTE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(wasteData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to record waste.')
      }

      const savedWaste = mapWaste(data.waste)
      const updatedProduct = mapProduct(data.product)

      setWasteRecords((previous) => [savedWaste, ...previous])

      // Keep the product in inventory even when its quantity becomes zero.
      setProducts((previous) =>
        previous.map((product) =>
          product.id === updatedProduct.id ? updatedProduct : product
        )
      )

      setDismissedExpiredIds((previous) => [
        ...previous,
        selectedProduct.id,
      ])

      setWasteForm({ ...initialWasteForm })

      alert('Waste recorded successfully. Inventory has been updated.')
    } catch (error) {
      console.error('Record Waste Error:', error)
      alert(error.message)
    } finally {
      setSavingWaste(false)
    }
  }

  function dismissExpiredPopup() {
    setDismissedExpiredIds((previous) => [
      ...previous,
      ...expiredProducts.map((product) => product.id),
    ])

    setShowExpiredPopup(false)
  }

  function handleAccountChange(event) {
    const { name, value } = event.target
    setAccountForm((previous) => ({ ...previous, [name]: value }))
  }

  // Save vendor details in MongoDB.
  async function handleAccountSave(event) {
    event.preventDefault()
    setSavingVendor(true)

    const updatedVendor = {
      ...accountForm,
      vendorName: accountForm.vendorName.trim() || 'Vendor',
    }

    try {
      const response = await fetch(VENDOR_API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVendor),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save vendor details.')
      }

      const savedVendor = { ...initialVendor, ...data }

      setVendor(savedVendor)
      setAccountForm(savedVendor)

      alert('Vendor account details saved successfully.')
    } catch (error) {
      console.error('Save Vendor Error:', error)
      alert(error.message)
    } finally {
      setSavingVendor(false)
    }
  }

  const pages = [
    { id: 'dashboard', label: 'Dashboard', icon: '▦' },
    { id: 'inventory', label: 'Inventory', icon: '📦' },
    { id: 'sell-first', label: 'Sell First', icon: '⏳' },
    { id: 'waste', label: 'Waste Tracking', icon: '♻' },
    { id: 'reports', label: 'Reports', icon: '📊' },
  ]

  const pageTitles = {
    dashboard: 'Dashboard',
    inventory: 'Inventory',
    'sell-first': 'Sell First',
    waste: 'Waste Tracking',
    reports: 'Reports',
    account: 'Vendor Account',
  }

  function navigateTo(page) {
    setCurrentPage(page)
    setShowForm(false)
    setEditingId(null)

    if (page === 'account') {
      setAccountForm(vendor)
    }
  }

  function InventoryTable() {
    const visibleProducts = products.filter((product) => {
      if (inventoryFilter === 'All') return true
      return product.category === inventoryFilter
    })

    if (productsLoading) return <p>Loading products...</p>

    if (visibleProducts.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">🥬</div>
          <h4>No products found</h4>
          <p>
            {products.length === 0
              ? 'Click “Add Product” to record your first item.'
              : `There are no ${inventoryFilter.toLowerCase()} in your inventory.`}
          </p>
        </div>
      )
    }

    return (
      <div className="table-wrap">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Purchase Date</th>
              <th>Estimated Expiry</th>
              <th>Stock Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {visibleProducts.map((product) => {
              const expired = isExpired(product)
              const quantity = Number(product.quantity)
              const outOfStock = quantity === 0
              const lowStock =
                quantity > 0 &&
                quantity <= Number(product.minStock)

              return (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    <small>{product.category}</small>
                  </td>

                  <td>{product.quantity} {product.unit}</td>
                  <td>{formatDate(product.purchaseDate)}</td>
                  <td>{formatDate(getExpiryDate(product))}</td>

                  <td>
                    {outOfStock ? (
                      <span className="stock-badge out">Out of Stock</span>
                    ) : expired ? (
                      <span className="stock-badge out">Expired</span>
                    ) : lowStock ? (
                      <span className="stock-badge low">Low Stock</span>
                    ) : (
                      <span className="stock-badge normal">In Stock</span>
                    )}
                  </td>

                  <td>
                    <div className="table-actions">
                      {expired && (
                        <button
                          type="button"
                          className="secondary-button record-waste-button"
                          onClick={() => openWasteForm(product, 'Expired')}
                        >
                          Record Waste
                        </button>
                      )}

                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => handleDelete(product)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )
  }

  function InventoryFilters() {
    return (
      <div className="inventory-filters">
        {['All', 'Fruits', 'Vegetables'].map((filter) => (
          <button
            type="button"
            key={filter}
            className={`filter-button ${inventoryFilter === filter ? 'active' : ''}`}
            onClick={() => setInventoryFilter(filter)}
          >
            {filter === 'All' ? 'All Products' : filter}
          </button>
        ))}
      </div>
    )
  }

  function ProductForm() {
    return (
      <section className="panel form-panel">
        <div className="panel-heading">
          <div>
            <h3>{editingId !== null ? 'Edit Product' : 'Add New Product'}</h3>
            <p>Enter the product and stock details.</p>
          </div>

          <button
            type="button"
            className="close-button"
            onClick={handleCancel}
            aria-label="Close form"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          <label>
            Product Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Tomatoes"
              required
            />
          </label>

          <label>
            Category
            <select name="category" value={form.category} onChange={handleChange}>
              <option>Vegetables</option>
              <option>Fruits</option>
              <option>Dairy</option>
              <option>Other</option>
            </select>
          </label>

          <label>
            Quantity
            <input
              name="quantity"
              type="number"
              min="0"
              step="any"
              value={form.quantity}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Unit
            <select name="unit" value={form.unit} onChange={handleChange}>
              <option>kg</option>
              <option>g</option>
              <option>litres</option>
              <option>pieces</option>
            </select>
          </label>

          <label>
            Purchase Date
            <input
              name="purchaseDate"
              type="date"
              value={form.purchaseDate}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Estimated Shelf Life (days)
            <input
              name="shelfLife"
              type="number"
              min="1"
              step="1"
              value={form.shelfLife}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Cost per Unit (₹)
            <input
              name="price"
              type="number"
              min="0"
              step="any"
              value={form.price}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Minimum Stock Alert
            <input
              name="minStock"
              type="number"
              min="0"
              step="any"
              value={form.minStock}
              onChange={handleChange}
              required
            />
          </label>

          <div className="form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={handleCancel}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button" disabled={savingProduct}>
              {savingProduct
                ? 'Saving...'
                : editingId !== null
                  ? 'Update Product'
                  : 'Save Product'}
            </button>
          </div>
        </form>
      </section>
    )
  }

  function SellFirstList() {
    if (productsLoading) return <p>Loading products...</p>

    if (sellFirstProducts.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">⏳</div>
          <h4>No priority items right now</h4>
          <p>Products with three days or less of estimated shelf life appear here.</p>
        </div>
      )
    }

    return (
      <div className="priority-list">
        {sellFirstProducts.map((product) => {
          const daysLeft = getDaysLeft(product)

          return (
            <div className="priority-item" key={product.id}>
              <div>
                <strong>{product.name}</strong>
                <p>{product.quantity} {product.unit} remaining</p>
              </div>

              <span className={`stock-badge ${daysLeft < 0 ? 'out' : 'low'}`}>
                {daysLeft < 0
                  ? 'Past Estimated Expiry'
                  : daysLeft === 0
                    ? 'Expires Today'
                    : daysLeft === 1
                      ? '1 Day Left'
                      : `${daysLeft} Days Left`}
              </span>
            </div>
          )
        })}
      </div>
    )
  }

  function WasteRecordsTable({ records = wasteRecords } = {}) {
    if (wasteLoading) return <p>Loading waste records...</p>

    if (records.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">♻️</div>
          <h4>No waste records yet</h4>
          <p>Your recorded waste entries will appear here.</p>
        </div>
      )
    }

    return (
      <div className="table-wrapper">
        <table className="waste-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Reason</th>
              <th>Expiry / Waste Date</th>
              <th>Recorded Date</th>
              <th>Estimated Loss</th>
            </tr>
          </thead>

          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.productName}</td>
                <td>{record.quantity} {record.unit}</td>
                <td>{record.reason}</td>
                <td>{formatDate(getWasteDate(record))}</td>
                <td>{formatDate(getRecordedDate(record))}</td>
                <td>₹{getWasteLoss(record).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  function VendorAccountPage() {
    return (
      <section className="panel account-panel">
        <div className="panel-heading">
          <div>
            <h3>Vendor Account Details</h3>
            <p>View and update your vendor and business information.</p>
          </div>
          <div className="account-avatar">V</div>
        </div>

        {vendorLoading ? (
          <p>Loading vendor details...</p>
        ) : (
          <form className="product-form account-form" onSubmit={handleAccountSave}>
            <label>
              Vendor Name
              <input
                name="vendorName"
                value={accountForm.vendorName || ''}
                onChange={handleAccountChange}
                placeholder="Enter vendor name"
                required
              />
            </label>

            <label>
              Business Name
              <input
                name="businessName"
                value={accountForm.businessName || ''}
                onChange={handleAccountChange}
                placeholder="Enter shop/business name"
              />
            </label>

            <label>
              Phone Number
              <input
                name="phone"
                type="tel"
                value={accountForm.phone || ''}
                onChange={handleAccountChange}
                placeholder="Enter phone number"
              />
            </label>

            <label>
              Email Address
              <input
                name="email"
                type="email"
                value={accountForm.email || ''}
                onChange={handleAccountChange}
                placeholder="Enter email address"
              />
            </label>

            <label className="account-full-width">
              Business Address
              <textarea
                name="address"
                value={accountForm.address || ''}
                onChange={handleAccountChange}
                placeholder="Enter business address"
                rows="3"
              />
            </label>

            <div className="form-actions account-full-width">
              <button
                type="submit"
                className="primary-button"
                disabled={savingVendor}
              >
                {savingVendor ? 'Saving...' : 'Save Account Details'}
              </button>
            </div>
          </form>
        )}
      </section>
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">FreshStock<span>.</span></h2>

        <p className="menu-title">MAIN MENU</p>

        <nav>
          {pages.map((page) => (
            <button
              type="button"
              key={page.id}
              className={`nav-link ${currentPage === page.id ? 'active' : ''}`}
              onClick={() => navigateTo(page.id)}
            >
              <span>{page.icon}</span>
              {page.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className={`sidebar-bottom account-nav ${currentPage === 'account' ? 'active' : ''}`}
          onClick={() => navigateTo('account')}
        >
          <span className="vendor-avatar">
            {(vendor.vendorName || 'V').charAt(0).toUpperCase()}
          </span>
          <span className="vendor-sidebar-text">
            <strong>{vendor.vendorName || 'Vendor'}</strong>
            <small>Vendor Account</small>
          </span>
          <span className="account-arrow">›</span>
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">INVENTORY MANAGEMENT</p>
            <h1>{pageTitles[currentPage]}</h1>
          </div>

          {currentPage === 'inventory' && (
            <button
              type="button"
              className="primary-button"
              onClick={handleAddProduct}
            >
              + Add Product
            </button>
          )}
        </header>

        {currentPage === 'dashboard' && (
          <>
            <section className="welcome">
              <div>
                <p className="welcome-label">YOUR INVENTORY, SIMPLIFIED</p>
                <h2>Good day, {vendor.vendorName || 'Vendor'}! 👋</h2>
                <p>Track your stock, prioritize products, and reduce waste.</p>
              </div>
              <div className="welcome-icon">🌱</div>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <div className="stat-top"><span>Total Products</span><span className="stat-icon green">📦</span></div>
                <h2>{productsLoading ? '...' : products.length}</h2>
                <p>Products in your inventory</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>Low Stock</span><span className="stat-icon orange">⚠️</span></div>
                <h2>{productsLoading ? '...' : lowStockCount}</h2>
                <p>Products needing restock</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>Sell First</span><span className="stat-icon yellow">⏳</span></div>
                <h2>{productsLoading ? '...' : sellFirstProducts.length}</h2>
                <p>Items needing priority</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>Inventory Value</span><span className="stat-icon red">₹</span></div>
                <h2>₹{inventoryValue.toFixed(2)}</h2>
                <p>Estimated value of current stock</p>
              </article>
            </section>

            {expiredProducts.length > 0 && (
              <section className="expired-alert">
                <strong>{expiredProducts.length} expired product(s) need your attention.</strong>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setShowExpiredPopup(true)}
                >
                  Review expired products →
                </button>
              </section>
            )}

            <section className="panel inventory-panel">
              <div className="panel-heading">
                <div>
                  <h3>Inventory Overview</h3>
                  <p>Products currently recorded in your inventory.</p>
                </div>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => navigateTo('inventory')}
                >
                  View Inventory →
                </button>
              </div>
              {InventoryTable()}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Sell First Recommendations</h3>
                  <p>Products with three days or less of estimated shelf life remaining.</p>
                </div>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => navigateTo('sell-first')}
                >
                  View All →
                </button>
              </div>
              {SellFirstList()}
            </section>
          </>
        )}

        {currentPage === 'inventory' && (
          <>
            {showForm && ProductForm()}

            <section className="panel inventory-panel">
              <div className="panel-heading">
                <div>
                  <h3>Inventory Overview</h3>
                  <p>Add, update, and manage your available products.</p>
                </div>
              </div>
              {InventoryFilters()}
              {InventoryTable()}
            </section>
          </>
        )}

        {currentPage === 'sell-first' && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Sell First Recommendations</h3>
                <p>Products with three days or less of estimated shelf life remaining.</p>
              </div>
            </div>
            {SellFirstList()}
          </section>
        )}

        {currentPage === 'waste' && (
          <>
            <section className="stats-grid waste-stats">
              <article className="stat-card">
                <div className="stat-top"><span>Waste Records — This Month</span><span className="stat-icon green">♻️</span></div>
                <h2>{wasteLoading ? '...' : currentMonthWasteRecords.length}</h2>
                <p>Entries recorded in {new Date(`${currentMonthKey}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>Wasted Quantity — This Month</span><span className="stat-icon orange">📦</span></div>
                <h2>
                  {Object.keys(currentMonthWasteQuantityByUnit).length === 0
                    ? '0'
                    : Object.entries(currentMonthWasteQuantityByUnit)
                        .map(([unit, quantity]) => `${quantity} ${unit}`)
                        .join(', ')}
                </h2>
                <p>Total quantity recorded this month</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>Financial Loss — This Month</span><span className="stat-icon red">₹</span></div>
                <h2>₹{currentMonthWasteLoss.toFixed(2)}</h2>
                <p>Estimated loss from this month's records</p>
              </article>
            </section>

            <section className="panel form-panel">
              <div className="panel-heading">
                <div>
                  <h3>Record Wasted Stock</h3>
                  <p>Record discarded products and update your available inventory.</p>
                </div>
              </div>

              <form className="waste-form" onSubmit={handleRecordWaste}>
                <div className="form-group">
                  <label>Product Name</label>
                  <select
                    name="productName"
                    value={wasteForm.productName}
                    onChange={handleWasteChange}
                    required
                  >
                    <option value="">Select Product</option>
                    {products
                      .filter((product) => Number(product.quantity) > 0)
                      .map((product) => (
                        <option key={product.id} value={String(product.id)}>
                          {product.name} ({product.quantity} {product.unit} available)
                        </option>
                      ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Wasted Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    value={wasteForm.quantity}
                    onChange={handleWasteChange}
                    min="0.01"
                    step="any"
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Waste Reason</label>
                  <select
                    name="reason"
                    value={wasteForm.reason}
                    onChange={handleWasteChange}
                  >
                    <option value="Spoiled">Spoiled</option>
                    <option value="Expired">Expired</option>
                    <option value="Damaged">Damaged</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingWaste || productsLoading || wasteLoading}
                >
                  {savingWaste ? 'Recording...' : 'Record Waste'}
                </button>
              </form>
            </section>

            <section className="panel waste-history">
              <div className="panel-heading">
                <div>
                  <h3>Waste Records — Current Month</h3>
                  <p>
                    Only waste entries recorded during{' '}
                    {new Date(`${currentMonthKey}-01T00:00:00`).toLocaleDateString(
                      'en-IN',
                      { month: 'long', year: 'numeric' }
                    )} are shown here.
                  </p>
                </div>
              </div>

              <div className="waste-summary">
                <article className="waste-summary-card">
                  <h4>Total Wasted Quantity</h4>
                  <p>
                    {Object.keys(currentMonthWasteQuantityByUnit).length === 0
                      ? '0'
                      : Object.entries(currentMonthWasteQuantityByUnit)
                          .map(([unit, quantity]) => `${quantity} ${unit}`)
                          .join(', ')}
                  </p>
                </article>

                <article className="waste-summary-card">
                  <h4>Current Month Financial Loss</h4>
                  <p>₹{currentMonthWasteLoss.toFixed(2)}</p>
                </article>
              </div>

              <WasteRecordsTable records={currentMonthWasteRecords} />
            </section>
          </>
        )}

        {currentPage === 'reports' && (
          <>
            <section className="stats-grid reports-stats">
              <article className="stat-card">
                <div className="stat-top"><span>Current Inventory Value</span><span className="stat-icon green">₹</span></div>
                <h2>₹{inventoryValue.toFixed(2)}</h2>
                <p>Estimated value of available stock</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>Current Month Financial Loss</span><span className="stat-icon red">📉</span></div>
                <h2>₹{currentMonthWasteLoss.toFixed(2)}</h2>
                <p>Loss from waste recorded this month</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>Current Month Waste Records</span><span className="stat-icon orange">♻️</span></div>
                <h2>{currentMonthWasteRecords.length}</h2>
                <p>Entries recorded this month</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>Products in Inventory</span><span className="stat-icon yellow">📦</span></div>
                <h2>{products.length}</h2>
                <p>Currently recorded products</p>
              </article>
            </section>

            <section className="panel report-panel">
              <div className="panel-heading">
                <div>
                  <h3>Waste Analysis by Reason</h3>
                  <p>Quantity wasted by reason during the current month.</p>
                </div>
              </div>

              {Object.keys(currentMonthWasteByReason).length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📊</div>
                  <h4>No report data available</h4>
                  <p>Record waste entries to see the waste analysis here.</p>
                </div>
              ) : (
                <div className="report-list">
                  {Object.entries(currentMonthWasteByReason).map(([reason, quantity]) => (
                    <div className="report-item" key={reason}>
                      <div>
                        <strong>{reason}</strong>
                        <p>{quantity} units recorded</p>
                      </div>
                      <span>{quantity}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="panel report-panel">
              <div className="panel-heading">
                <div>
                  <h3>Monthly Waste Report</h3>
                  <p>Month-wise wasted quantity, number of records, and estimated financial loss.</p>
                </div>
              </div>

              {sortedMonthlyReports.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📅</div>
                  <h4>No monthly data available</h4>
                  <p>Record waste entries with valid dates to see monthly reports here.</p>
                </div>
              ) : (
                <div className="report-list">
                  {sortedMonthlyReports.map(([month, data]) => {
                    const monthName = new Date(`${month}-01T00:00:00`).toLocaleDateString('en-IN', {
                      month: 'long',
                      year: 'numeric',
                    })

                    const monthlyQuantity = Object.entries(data.quantityByUnit)
                      .map(([unit, quantity]) => `${quantity} ${unit}`)
                      .join(', ')

                    return (
                      <div className="report-item" key={month}>
                        <div>
                          <strong>{monthName}</strong>
                          <p>Wasted quantity: {monthlyQuantity}</p>
                          <p>Waste records: {data.records}</p>
                        </div>
                        <span>₹{data.loss.toFixed(2)}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            <section className="panel report-panel">
              <div className="panel-heading">
                <div>
                  <h3>All Waste Records</h3>
                  <p>Complete history of waste entries across all months.</p>
                </div>
              </div>
              <WasteRecordsTable />
            </section>
          </>
        )}

        {currentPage === 'account' && VendorAccountPage()}

        <footer>
          FreshStock · Smart Inventory Management and Waste Reduction System
        </footer>
      </main>

      {showExpiredPopup && expiredProducts.length > 0 && (
        <div className="modal-overlay" role="presentation">
          <section
            className="expired-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="expired-title"
          >
            <div className="modal-heading">
              <div>
                <span className="modal-warning-icon">⚠️</span>
                <h2 id="expired-title">Expired Products Detected</h2>
                <p>These products have passed their estimated shelf life.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={dismissExpiredPopup}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="expired-product-list">
              {expiredProducts.map((product) => (
                <div className="expired-product-item" key={product.id}>
                  <div>
                    <strong>{product.name}</strong>
                    <p>{product.quantity} {product.unit} available</p>
                    <small>Estimated expiry: {formatDate(getExpiryDate(product))}</small>
                  </div>

                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => openWasteForm(product, 'Expired')}
                  >
                    Record as Waste
                  </button>
                </div>
              ))}
            </div>

            <div className="modal-footer">
              <p>Inventory will only be updated after you confirm a waste record.</p>
              <button
                type="button"
                className="secondary-button"
                onClick={dismissExpiredPopup}
              >
                Review Later
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
