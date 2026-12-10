import { useEffect, useRef, useState } from 'react'
import { fetchAdminOrderDetail, confirmAdminBankTransfer, confirmAdminOfflinePayment, updateAdminOrderStatus } from '../api/ApiService'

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

function displayMoney(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? `NT$ ${value.toLocaleString('zh-TW')}`
    : '未提供'
}

function AdminOrderDetail({ orderId, onBack }) {
  const [detail, setDetail] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [isConfirming, setIsConfirming] = useState(false)
  const [message, setMessage] = useState('')
  const [needsReload, setNeedsReload] = useState(false)

  const confirmingRef = useRef(false)

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  const isProcessing = isConfirming || isUpdatingStatus

  useEffect(() => {
    let active = true

    async function loadDetail() {
      setIsLoading(true)
      setError('')
      setDetail(null)

      try {
        const data = await fetchAdminOrderDetail(orderId)

        if (!data?.order || !Array.isArray(data.items)) {
          throw new Error('訂單明細資料格式不正確')
        }

        if (active) {
          setDetail(data)
          setNeedsReload(false)
        }
      } catch (error) {
        if (active) {
          setError(error.message || '載入訂單明細失敗')
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadDetail()

    return () => {
      active = false
    }
  }, [orderId, reloadKey])

  const order = detail?.order

    const isStoreCashPayment =
    order?.paymentMethod === 'CASH_AT_STORE' &&
    order?.deliveryMethod === 'STORE_PICKUP'

  const isConvenienceStorePayment =
    order?.paymentMethod === 'CASH_ON_DELIVERY' &&
    ['SEVEN_ELEVEN', 'FAMILY_MART'].includes(
      order?.deliveryMethod
    )

  const canConfirmOfflinePayment =
    order?.paymentStatus === 'PENDING' &&
    (
      (
        isStoreCashPayment &&
        order?.orderStatus === 'READY_FOR_PICKUP'
      ) ||
      (
        isConvenienceStorePayment &&
        order?.orderStatus === 'SHIPPED'
      )
    )

  const offlinePaymentLabel = isStoreCashPayment
    ? '確認現金收款'
    : '確認超商代收款'

  function getNextOrderAction(order) {
    if (
      !order ||
      !order.paymentMethod ||
      !order.paymentStatus ||
      !order.deliveryMethod
    ) {
      return null
    }

    switch (order.orderStatus) {
      case 'PENDING':
        return {
          status: 'PREPARING',
          label: '開始準備'
        }

      case 'PREPARING':
        if (order.deliveryMethod === 'STORE_PICKUP') {
          return {
            status: 'READY_FOR_PICKUP',
            label: '備妥待取貨'
          }
        }

        if ([
          'HOME_DELIVERY',
          'SEVEN_ELEVEN',
          'FAMILY_MART'
        ].includes(order.deliveryMethod)) {
          return {
            status: 'SHIPPED',
            label: '確認出貨'
          }
        }

        return null

      case 'SHIPPED':
        if (![
          'HOME_DELIVERY',
          'SEVEN_ELEVEN',
          'FAMILY_MART'
        ].includes(order.deliveryMethod)) {
          return null
        }

        return {
          status: 'COMPLETED',
          label: '完成訂單'
        }

      case 'READY_FOR_PICKUP':
        return order.deliveryMethod === 'STORE_PICKUP'
          ? { status: 'COMPLETED', label: '完成訂單' }
          : null

      default:
        return null
    }
  }

  const nextAction = getNextOrderAction(order)

  let statusBlockedReason = ''

  if (nextAction) {
    const handingOver = [
      'SHIPPED',
      'READY_FOR_PICKUP'
    ].includes(nextAction.status)

    if (
      handingOver &&
      order.paymentMethod === 'BANK_TRANSFER' &&
      order.paymentStatus !== 'PAID'
    ) {
      statusBlockedReason = '請先確認轉帳收款，再出貨或標記為待取貨。'
    } else if (
      nextAction.status === 'COMPLETED' &&
      order.paymentStatus !== 'PAID'
    ) {
      statusBlockedReason = '尚未確認收款，無法完成訂單。'
    }
  }

    const canConfirmBankTransfer =
    order?.paymentMethod === 'BANK_TRANSFER' &&
    order?.paymentStatus === 'PENDING' &&
    order?.orderStatus != null &&
    order.orderStatus !== 'CANCELLED'

  async function handleConfirmBankTransfer() {
    if (
      confirmingRef.current ||
      isLoading ||
      needsReload ||
      !canConfirmBankTransfer
    ) {
      return
    }

    const confirmed = window.confirm(
      `請確認已核對訂單 #${order.id} 的銀行入帳。\n` +
      `訂單總額：${displayMoney(order.totalPrice)}\n\n` +
      '確定將此訂單標記為已付款？'
    )

    if (!confirmed) return

    confirmingRef.current = true
    setIsConfirming(true)
    setMessage('')

    try {
      const updatedOrder = await confirmAdminBankTransfer(order.id)

      // 更新訂單基本資料，保留原本的商品明細
      setDetail(current =>
        current
          ? { ...current, order: updatedOrder }
          : current
      )

      setMessage('轉帳收款已確認，訂單付款狀態為「已付款」。')
    } catch (error) {
      setNeedsReload(true)
      setMessage(
        `${error.message || '確認收款未能確認結果'}。` +
        '請先重新載入，確認目前付款狀態。'
      )
    } finally {
      confirmingRef.current = false
      setIsConfirming(false)
    }
  }

  async function handleUpdateOrderStatus() {
    if (
      confirmingRef.current ||
      isLoading ||
      needsReload ||
      !nextAction ||
      statusBlockedReason
    ) {
      return
    }

    const confirmed = window.confirm(
      `確定要對訂單 #${order.id} 執行「${nextAction.label}」？`
    )

    if (!confirmed) return

    confirmingRef.current = true
    setIsUpdatingStatus(true)
    setMessage('')

    try {
      const updatedOrder = await updateAdminOrderStatus(
        order.id,
        nextAction.status
      )

      setDetail(current =>
        current
          ? { ...current, order: updatedOrder }
          : current
      )

      setMessage(
        `訂單狀態已更新為「${displayLabel(
          orderStatusLabels,
          updatedOrder.orderStatus
        )}」。`
      )
    } catch (error) {
      setNeedsReload(true)
      setMessage(
        `${error.message || '訂單狀態更新未能確認結果'}。` +
        '請先重新載入，確認目前狀態。'
      )
    } finally {
      confirmingRef.current = false
      setIsUpdatingStatus(false)
    }
  }

  async function handleConfirmOfflinePayment() {
    if (
      confirmingRef.current ||
      isLoading ||
      needsReload ||
      !canConfirmOfflinePayment
    ) {
      return
    }

    const reminder = isStoreCashPayment
      ? '請確認現場已實際收到現金。'
      : '請確認已核對超商代收款確認資料。'

    const confirmed = window.confirm(
      `訂單 #${order.id}\n` +
      `訂單總額：${displayMoney(order.totalPrice)}\n\n` +
      `${reminder}\n` +
      '確定將此訂單標記為已付款？'
    )

    if (!confirmed) return

    confirmingRef.current = true
    setIsConfirming(true)
    setMessage('')

    try {
      const updatedOrder = await confirmAdminOfflinePayment(
        order.id
      )

      // 更新訂單資訊，保留商品明細
      setDetail(current =>
        current
          ? { ...current, order: updatedOrder }
          : current
      )

      setMessage('收款已確認，訂單付款狀態為「已付款」。')
    } catch (error) {
      setNeedsReload(true)
      setMessage(
        `${error.message || '收款確認未能確認結果'}。` +
        '請先重新載入，確認目前付款狀態。'
      )
    } finally {
      confirmingRef.current = false
      setIsConfirming(false)
    }
  }

  return (
    <main className="admin-orders-page admin-order-detail">
      <section className="admin-orders-heading">
        <h1>訂單 #{orderId}</h1>

        <div className="admin-order-detail-actions">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onBack}
          >
            返回訂單列表
          </button>

          <button
            type="button"
            disabled={isLoading || isProcessing}
            onClick={() => {
              setMessage('')
              setReloadKey(value => value + 1)
            }}
          >
            {isLoading ? '載入中…' : '重新載入'}
          </button>
        </div>
      </section>

      {error && <p role="alert">{error}</p>}

      {message && (
        <p role="status" aria-live="polite">
          {message}
        </p>
      )}

      {isLoading ? (
        <p role="status">正在取得訂單明細…</p>
      ) : !error && order && (
        <>
          <section>
            <h2>訂單資訊</h2>

            <dl className="admin-order-info">
              <div>
                <dt>成立時間（台灣）</dt>
                <dd>
                  {order.orderTime
                    ? order.orderTime.replace('T', ' ').slice(0, 19)
                    : '未提供'}
                </dd>
              </div>

              <div>
                <dt>會員帳號</dt>
                <dd>{order.username ?? '未提供'}</dd>
              </div>

              <div>
                <dt>訂單狀態</dt>
                <dd>
                  {displayLabel(orderStatusLabels, order.orderStatus)}
                </dd>
              </div>

              <div>
                <dt>付款方式</dt>
                <dd>
                  {displayLabel(
                    paymentMethodLabels,
                    order.paymentMethod
                  )}
                </dd>
              </div>

              <div>
                <dt>付款狀態</dt>
                <dd>
                  {displayLabel(
                    paymentStatusLabels,
                    order.paymentStatus
                  )}
                </dd>
              </div>
            </dl>

            {canConfirmBankTransfer && (
              <div className="admin-order-payment-actions">
                <p>
                  請先核對銀行實際入帳，再確認收款。
                  此操作不會自動出貨。
                </p>

                <button
                  type="button"
                  disabled={isProcessing || needsReload}
                  onClick={handleConfirmBankTransfer}
                >
                  {isConfirming ? '確認中…' : '確認轉帳收款'}
                </button>
              </div>
            )}

            {canConfirmOfflinePayment && (
              <div className="admin-order-payment-actions">
                <p>
                  {isStoreCashPayment
                    ? '請確認現場已收到現金，再執行收款確認。'
                    : '請先核對超商代收款確認資料，再執行收款確認。'}
                </p>

                <button
                  type="button"
                  disabled={isProcessing || needsReload}
                  onClick={handleConfirmOfflinePayment}
                >
                  {isConfirming
                    ? '確認中…'
                    : offlinePaymentLabel}
                </button>
              </div>
            )}

            {nextAction && (
              <div className="admin-order-payment-actions">
                <p>
                  {statusBlockedReason ||
                    `下一步：${nextAction.label}。請確認實際處理進度後再操作。`}
                </p>

                <button
                  type="button"
                  disabled={
                    isProcessing ||
                    needsReload ||
                    Boolean(statusBlockedReason)
                  }
                  onClick={handleUpdateOrderStatus}
                >
                  {isUpdatingStatus
                    ? '更新中…'
                    : nextAction.label}
                </button>
              </div>
            )}
          </section>

          <section>
            <h2>收件與取貨資訊</h2>

            <dl className="admin-order-info">
              <div>
                <dt>配送方式</dt>
                <dd>
                  {displayLabel(deliveryLabels, order.deliveryMethod)}
                </dd>
              </div>

              <div>
                <dt>收件人</dt>
                <dd>{order.recipientName || '未提供'}</dd>
              </div>

              <div>
                <dt>聯絡手機</dt>
                <dd>{order.recipientPhone || '未提供'}</dd>
              </div>

              {order.deliveryMethod === 'HOME_DELIVERY' && (
                <div>
                  <dt>配送地址</dt>
                  <dd>{order.deliveryAddress || '未提供'}</dd>
                </div>
              )}

              {['SEVEN_ELEVEN', 'FAMILY_MART'].includes(
                order.deliveryMethod
              ) && (
                <>
                  <div>
                    <dt>取貨門市</dt>
                    <dd>{order.pickupStoreName || '未提供'}</dd>
                  </div>

                  <div>
                    <dt>門市代碼</dt>
                    <dd>{order.pickupStoreCode || '未提供'}</dd>
                  </div>
                </>
              )}

              {order.deliveryMethod === 'STORE_PICKUP' && (
                <div>
                  <dt>取貨日期</dt>
                  <dd>{order.pickupDate || '未提供'}</dd>
                </div>
              )}
            </dl>
          </section>

          <section>
            <h2>商品明細</h2>

            {detail.items.length === 0 ? (
              <p>此訂單沒有商品明細資料。</p>
            ) : (
              <div className="admin-orders-table-wrapper">
                <table className="admin-order-items-table">
                  <thead>
                    <tr>
                      <th scope="col">商品編號</th>
                      <th scope="col">商品名稱</th>
                      <th scope="col">下單單價</th>
                      <th scope="col">數量</th>
                      <th scope="col">小計</th>
                    </tr>
                  </thead>

                  <tbody>
                    {detail.items.map((item, index) => (
                      <tr key={`${item.productId}-${index}`}>
                        <td>{item.productId}</td>
                        <td>{item.productTitle}</td>
                        <td>{displayMoney(item.unitPrice)}</td>
                        <td>{item.quantity}</td>
                        <td>{displayMoney(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section>
            <h2>訂單金額</h2>

            <dl className="admin-order-info">
              <div>
                <dt>商品小計</dt>
                <dd>{displayMoney(order.subtotal)}</dd>
              </div>

              <div>
                <dt>運費</dt>
                <dd>{displayMoney(order.shippingFee)}</dd>
              </div>

              <div>
                <dt>總金額</dt>
                <dd>{displayMoney(order.totalPrice)}</dd>
              </div>
            </dl>
          </section>
        </>
      )}
    </main>
  )
}

export default AdminOrderDetail