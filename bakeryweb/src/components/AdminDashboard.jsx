import { useState } from 'react'
import AdminProducts from './AdminProducts'
import AdminOrders from './AdminOrders'

function AdminDashboard() {
  const [section, setSection] = useState('products')

  return (
    <div className="admin-dashboard">
      <nav
        className="admin-dashboard-nav"
        aria-label="管理後台功能"
      >
        <button
          type="button"
          className={section === 'products' ? 'active' : ''}
          aria-pressed={section === 'products'}
          onClick={() => setSection('products')}
        >
          商品管理
        </button>

        <button
          type="button"
          className={section === 'orders' ? 'active' : ''}
          aria-pressed={section === 'orders'}
          onClick={() => setSection('orders')}
        >
          訂單管理
        </button>
      </nav>

      {section === 'products' && <AdminProducts />}

      {section === 'orders' && <AdminOrders />}
    </div>
  )
}

export default AdminDashboard