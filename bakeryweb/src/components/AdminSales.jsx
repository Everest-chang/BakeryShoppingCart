import { useState } from 'react'

function AdminSales() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [keyword, setKeyword] = useState('')

  const invalidDateRange =
    startDate !== '' &&
    endDate !== '' &&
    startDate > endDate

  return (
    <main className="admin-products-page admin-sales-page">
      <section className="admin-products-heading">
        <h1>銷量統計</h1>
        <p>依日期區間查看商品銷量與銷售金額。</p>
      </section>

      <p role="status">
        統計資料尚未串接，目前為介面預覽。
        「—」代表尚無資料，不代表數值為 0。
      </p>

      <form
        className="admin-sales-filters"
        onSubmit={event => event.preventDefault()}
      >
        <div className="admin-sales-field">
          <label htmlFor="sales-start-date">
            開始日期（台灣）
          </label>
          <input
            id="sales-start-date"
            type="date"
            value={startDate}
            max={endDate || undefined}
            aria-invalid={invalidDateRange}
            aria-describedby={
              invalidDateRange ? 'sales-date-error' : undefined
            }
            onChange={event => setStartDate(event.target.value)}
          />
        </div>

        <div className="admin-sales-field">
          <label htmlFor="sales-end-date">
            結束日期（台灣）
          </label>
          <input
            id="sales-end-date"
            type="date"
            value={endDate}
            min={startDate || undefined}
            aria-invalid={invalidDateRange}
            aria-describedby={
              invalidDateRange ? 'sales-date-error' : undefined
            }
            onChange={event => setEndDate(event.target.value)}
          />
        </div>

        <div className="admin-sales-field">
          <label htmlFor="sales-keyword">商品關鍵字</label>
          <input
            id="sales-keyword"
            type="search"
            placeholder="輸入商品名稱"
            value={keyword}
            onChange={event => setKeyword(event.target.value)}
          />
        </div>

        <button type="submit" disabled>
          查詢統計
        </button>

        <button
          type="button"
          onClick={() => {
            setStartDate('')
            setEndDate('')
            setKeyword('')
          }}
        >
          清除條件
        </button>
      </form>

      {invalidDateRange && (
        <p id="sales-date-error" role="alert">
          開始日期不可晚於結束日期。
        </p>
      )}

      <section className="admin-sales-summary">
        <h2>統計摘要</h2>

        <dl className="admin-sales-summary-grid">
          <div>
            <dt>符合條件的訂單數</dt>
            <dd>—</dd>
          </div>

          <div>
            <dt>商品銷售總件數</dt>
            <dd>—</dd>
          </div>

          <div>
            <dt>商品銷售金額（不含運費）</dt>
            <dd>—</dd>
          </div>
        </dl>
      </section>

      <section className="admin-sales-products">
        <h2>商品銷量</h2>

        <div className="admin-sales-table-wrapper">
          <table className="admin-sales-table">
            <caption>所選條件下的商品銷量統計</caption>

            <thead>
              <tr>
                <th scope="col">商品編號</th>
                <th scope="col">商品名稱</th>
                <th scope="col">銷售件數</th>
                <th scope="col">包含此商品的訂單數</th>
                <th scope="col">商品銷售金額</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan={5} className="admin-sales-empty">
                  尚未載入銷量統計資料
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-sales-notes">
        <h2>統計說明</h2>
        <p>
          預計依訂單成立日期篩選，統計目前已完成且已付款的訂單。
          商品金額使用下單時保存的單價，不使用目前售價。
        </p>
        <p>
          同一筆訂單可能包含多項商品，因此各商品的訂單數相加，
          不一定等於統計摘要中的訂單總數。
        </p>
        <p>
          折扣碼功能串接時，會再明確區分折扣前商品金額與折扣後金額。
        </p>
      </section>
    </main>
  )
}

export default AdminSales