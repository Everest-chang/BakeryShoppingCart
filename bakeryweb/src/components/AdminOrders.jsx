import { useEffect, useState } from 'react'
import { fetchAdminOrders } from '../api/ApiService'
import AdminOrderDetail from './AdminOrderDetail'

const deliveryLabels = {
  HOME_DELIVERY: '黑貓宅配',
  SEVEN_ELEVEN: '7-11 取貨',
  FAMILY_MART: '全家取貨',
  STORE_PICKUP: '到店取貨'
}

const paymentMethodLabels = {
  BANK_TRANSFER: '轉帳',
  CASH_ON_DELIVERY: '貨到付款',
  CASH_AT_STORE: '到店現金付款'
}

const paymentStatusLabels = {
  PENDING: '待付款',
  PAID: '已付款'
}

const orderStatusLabels = {
  PENDING: '待處理',
  PREPARING: '準備中',
  SHIPPED: '已出貨',
  READY_FOR_PICKUP: '待取貨',
  COMPLETED: '已完成',
  CANCELLED: '已取消'
}

function displayLabel(labels, value) {
  if (value == null) return '未提供'
  return labels[value] ?? `未知狀態（${value}）`
}

function displayTime(value) {
  if (!value) return '未提供'

  // 後端目前回傳台灣當地的 LocalDateTime，
  // 直接呈現，不額外轉換成瀏覽器時區。
  return value.replace('T', ' ').slice(0, 19)
}

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [selectedOrderId, setSelectedOrderId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadOrders() {
      setIsLoading(true)
      setError('')
      setOrders([])

      try {
        const data = await fetchAdminOrders()

        if (!Array.isArray(data)) {
          throw new Error('訂單資料格式不正確')
        }

        if (active) {
          setOrders(data)
        }
      } catch (error) {
        if (active) {
          setError(error.message || '載入訂單失敗，請稍後再試')
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadOrders()

    return () => {
      active = false
    }
  }, [reloadKey])

  if (selectedOrderId !== null) {
    return (
      <AdminOrderDetail
        key={selectedOrderId}
        orderId={selectedOrderId}
        onBack={() => {
          setSelectedOrderId(null)
          setReloadKey(value => value + 1)
        }}
      />
    )
  }

  return (
    <main className="admin-orders-page">
      <section className="admin-orders-heading">
        <h1>訂單管理</h1>
        <p>查看所有會員的訂單、付款與處理狀態。</p>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => setReloadKey(value => value + 1)}
        >
          {isLoading ? '載入中…' : '重新載入'}
        </button>
      </section>

      {error && (
        <p role="alert">{error}</p>
      )}

      {isLoading ? (
        <p role="status">正在取得訂單資料…</p>
      ) : !error && (
        orders.length === 0 ? (
          <p>目前沒有訂單。</p>
        ) : (
          <div
            className="admin-orders-table-wrapper"
            style={{ overflowX: 'auto' }}
          >
            <table className="admin-orders-table">
              <caption>所有會員的訂單</caption>

              <thead>
                <tr>
                  <th scope="col">訂單編號</th>
                  <th scope="col">成立時間（台灣）</th>
                  <th scope="col">會員帳號</th>
                  <th scope="col">總金額</th>
                  <th scope="col">配送方式</th>
                  <th scope="col">付款方式</th>
                  <th scope="col">付款狀態</th>
                  <th scope="col">訂單狀態</th>
                  <th scope="col">操作</th>
                </tr>
              </thead>

              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{displayTime(order.orderTime)}</td>
                    <td>{order.username ?? '未提供'}</td>

                    <td>
                      {typeof order.totalPrice === 'number'
                        ? `NT$ ${order.totalPrice.toLocaleString('zh-TW')}`
                        : '未提供'}
                    </td>

                    <td>
                      {displayLabel(
                        deliveryLabels,
                        order.deliveryMethod
                      )}
                    </td>

                    <td>
                      {displayLabel(
                        paymentMethodLabels,
                        order.paymentMethod
                      )}
                    </td>

                    <td>
                      {displayLabel(
                        paymentStatusLabels,
                        order.paymentStatus
                      )}
                    </td>

                    <td>
                      {displayLabel(
                        orderStatusLabels,
                        order.orderStatus
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                      >
                        查看
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </main>
  )
}

export default AdminOrders