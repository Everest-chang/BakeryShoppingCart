import { useState } from 'react'

function AdminMembers() {
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  return (
    <main className="admin-products-page admin-members-page">
      <section className="admin-products-heading">
        <h1>會員管理</h1>
        <p>
          查詢會員、修改姓名與電子郵件，以及管理帳號啟用狀態。
        </p>
      </section>

      <p role="status">
        會員資料尚未串接，目前為介面預覽，操作功能暫未開放。
      </p>

      <form
        className="admin-members-filters"
        onSubmit={event => event.preventDefault()}
      >
        <div className="admin-members-field">
          <label htmlFor="member-keyword">關鍵字</label>
          <input
            id="member-keyword"
            type="search"
            placeholder="帳號、姓名或 Email"
            value={keyword}
            onChange={event => setKeyword(event.target.value)}
          />
        </div>

        <div className="admin-members-field">
          <label htmlFor="member-status">帳號狀態</label>
          <select
            id="member-status"
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
          >
            <option value="all">全部</option>
            <option value="enabled">啟用中</option>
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

      <div className="admin-members-table-wrapper">
        <table className="admin-members-table">
          <caption>會員列表</caption>

          <thead>
            <tr>
              <th scope="col">編號</th>
              <th scope="col">帳號</th>
              <th scope="col">姓名</th>
              <th scope="col">Email</th>
              <th scope="col">帳號狀態</th>
              <th scope="col">操作</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td colSpan={6} className="admin-members-empty">
                尚未載入會員資料
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <section className="admin-member-editor">
        <h2>編輯會員</h2>
        <p>串接完成後，從列表選擇會員即可編輯。</p>

        <form onSubmit={event => event.preventDefault()}>
          <fieldset disabled>
            <legend>會員基本資料</legend>

            <div className="admin-members-field">
              <label htmlFor="edit-member-username">帳號</label>
              <input
                id="edit-member-username"
                type="text"
                value=""
                placeholder="尚未選擇會員"
                readOnly
              />
            </div>

            <div className="admin-members-field">
              <label htmlFor="edit-member-name">姓名</label>
              <input
                id="edit-member-name"
                type="text"
                placeholder="會員姓名"
              />
            </div>

            <div className="admin-members-field">
              <label htmlFor="edit-member-email">Email</label>
              <input
                id="edit-member-email"
                type="email"
                placeholder="會員電子郵件"
              />
            </div>

            <div className="admin-member-actions">
              <button type="submit">儲存修改</button>
              <button type="button">取消編輯</button>
            </div>
          </fieldset>
        </form>

        <div className="admin-member-status-actions">
          <h3>帳號狀態</h3>
          <p>啟用與停用會獨立確認，不隨姓名或 Email 一起儲存。</p>

          <button type="button" disabled>
            啟用帳號
          </button>

          <button type="button" disabled>
            停用帳號
          </button>
        </div>
      </section>
    </main>
  )
}

export default AdminMembers