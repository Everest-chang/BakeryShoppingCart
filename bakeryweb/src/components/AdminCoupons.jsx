import { useState } from 'react'

function AdminCoupons() {
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [discountType, setDiscountType] = useState('FIXED_AMOUNT')

  return (
    <main className="admin-products-page admin-coupons-page">
      <section className="admin-products-heading">
        <h1>折扣碼管理</h1>
        <p>管理折扣碼、優惠內容、使用條件與有效期限。</p>
      </section>

      <p role="status">
        折扣碼資料尚未串接，目前為介面預覽，儲存與狀態操作暫未開放。
      </p>

      <form
        className="admin-coupons-filters"
        onSubmit={event => event.preventDefault()}
      >
        <div className="admin-coupons-field">
          <label htmlFor="coupon-keyword">關鍵字</label>
          <input
            id="coupon-keyword"
            type="search"
            placeholder="折扣碼或優惠名稱"
            value={keyword}
            onChange={event => setKeyword(event.target.value)}
          />
        </div>

        <div className="admin-coupons-field">
          <label htmlFor="coupon-status">啟用狀態</label>
          <select
            id="coupon-status"
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
          >
            <option value="all">全部</option>
            <option value="enabled">已啟用</option>
            <option value="disabled">已停用</option>
          </select>
        </div>

        <button type="submit" disabled>
          查詢
        </button>

        <button
          type="button"
          onClick={() => {
            setKeyword('')
            setStatusFilter('all')
          }}
        >
          清除條件
        </button>
      </form>

      <div className="admin-coupons-table-wrapper">
        <table className="admin-coupons-table">
          <caption>折扣碼列表</caption>

          <thead>
            <tr>
              <th scope="col">折扣碼</th>
              <th scope="col">優惠名稱</th>
              <th scope="col">折扣內容</th>
              <th scope="col">最低消費</th>
              <th scope="col">有效期間</th>
              <th scope="col">啟用狀態</th>
              <th scope="col">操作</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td colSpan={7} className="admin-coupons-empty">
                尚未載入折扣碼資料
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <section className="admin-coupon-editor">
        <h2>新增／編輯折扣碼</h2>
        <p>
          以下可預覽表單與切換折扣類型，內容不會儲存。
        </p>

        <form onSubmit={event => event.preventDefault()}>
          <div className="admin-coupon-form-grid">
            <div className="admin-coupons-field">
              <label htmlFor="coupon-code">折扣碼</label>
              <input
                id="coupon-code"
                type="text"
                placeholder="例如 BAKERY100"
              />
            </div>

            <div className="admin-coupons-field">
              <label htmlFor="coupon-name">優惠名稱</label>
              <input
                id="coupon-name"
                type="text"
                placeholder="例如 新會員優惠"
              />
            </div>

            <div className="admin-coupons-field">
              <label htmlFor="coupon-type">折扣類型</label>
              <select
                id="coupon-type"
                value={discountType}
                onChange={event => setDiscountType(event.target.value)}
              >
                <option value="FIXED_AMOUNT">折抵固定金額</option>
                <option value="PERCENTAGE">折抵百分比</option>
              </select>
            </div>

            <div className="admin-coupons-field">
              <label htmlFor="coupon-value">
                {discountType === 'FIXED_AMOUNT'
                  ? '折抵金額（元）'
                  : '折抵比例（%）'}
              </label>

              <input
                key={discountType}
                id="coupon-value"
                type="number"
                min="1"
                max={
                  discountType === 'PERCENTAGE'
                    ? '100'
                    : undefined
                }
                step="1"
                placeholder={
                  discountType === 'FIXED_AMOUNT'
                    ? '例如 100'
                    : '例如 10'
                }
                aria-describedby="coupon-value-help"
              />

              <small id="coupon-value-help">
                {discountType === 'FIXED_AMOUNT'
                  ? '輸入 100 代表折抵 100 元。'
                  : '輸入 10 代表減免 10%，也就是打九折。'}
              </small>
            </div>

            <div className="admin-coupons-field">
              <label htmlFor="coupon-minimum">
                最低商品小計（元，不含運費）
              </label>
              <input
                id="coupon-minimum"
                type="number"
                min="0"
                step="1"
                placeholder="0 表示無最低消費"
              />
            </div>

            <div className="admin-coupons-field">
              <label htmlFor="coupon-enabled">啟用狀態</label>
              <select id="coupon-enabled" defaultValue="false">
                <option value="false">停用</option>
                <option value="true">啟用</option>
              </select>
            </div>

            <div className="admin-coupons-field">
              <label htmlFor="coupon-start">開始時間（台灣）</label>
              <input id="coupon-start" type="datetime-local" />
            </div>

            <div className="admin-coupons-field">
              <label htmlFor="coupon-end">結束時間（台灣）</label>
              <input id="coupon-end" type="datetime-local" />
            </div>
          </div>

          <div className="admin-coupon-actions">
            <button type="submit" disabled>
              儲存折扣碼
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default AdminCoupons