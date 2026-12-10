import { useState } from 'react'
import AdminProducts from './AdminProducts'
import AdminOrders from './AdminOrders'
import AdminMembers from './AdminMembers'
import AdminCoupons from './AdminCoupons'
import AdminSales from './AdminSales'

const sections = [
  { key: 'products', label: '商品管理' },
  { key: 'orders', label: '訂單管理' },
  { key: 'sales', label: '銷量統計' },
  { key: 'coupons', label: '折扣碼管理' },
  { key: 'members', label: '會員管理' }
]

function AdminDashboard() {
  const [section, setSection] = useState('products')

  return (
    <div className="admin-dashboard">
      <nav
        className="admin-dashboard-nav"
        aria-label="管理後台功能"
      >
        {sections.map(item => (
          <button
            key={item.key}
            type="button"
            className={section === item.key ? 'active' : ''}
            aria-pressed={section === item.key}
            onClick={() => setSection(item.key)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {section === 'products' && <AdminProducts />}

      {section === 'orders' && <AdminOrders />}

      {section === 'sales' && <AdminSales />}

      {section === 'coupons' && <AdminCoupons />}

      {section === 'members' && <AdminMembers />}
    </div>
  )
}

export default AdminDashboard