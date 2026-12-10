import { useEffect, useRef, useState } from 'react'
import { 
  fetchAdminProducts, 
  adjustAdminProductStock, 
  updateAdminProductActive,
  updateAdminProductPrice 
} from '../api/ApiService'

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [adjustments, setAdjustments] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [message, setMessage] = useState('')
  const [needsReload, setNeedsReload] = useState(false)
  const [priceInputs, setPriceInputs] = useState({})

  const submittingRef = useRef(false)

  // 原本的 useEffect、handleAdjustStock 和 return 接在下方
  useEffect(() => {
    let active = true

    async function loadProducts() {
      setIsLoading(true)
      setError('')
      setProducts([])

      try {
        const data = await fetchAdminProducts()

        if (!Array.isArray(data)) {
          throw new Error('商品資料格式不正確')
        }

        if (active) {
          setProducts(data)
          setNeedsReload(false)
        }
      } catch (error) {
        if (active) {
          setError(error.message || '載入商品失敗，請稍後再試')
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      active = false
    }
  }, [reloadKey])

      async function handleAdjustStock(product) {
    if (
      submittingRef.current ||
      isLoading ||
      needsReload
    ) {
      return
    }

    const input = adjustments[product.id] ?? ''
    const amount = Number(input)

    if (
      input.trim() === '' ||
      !Number.isInteger(amount) ||
      amount === 0 ||
      amount < -2147483648 ||
      amount > 2147483647
    ) {
      setMessage('請輸入非 0、且在 int 範圍內的整數。')
      return
    }

    const action = amount > 0 ? '增加' : '減少'

    if (!window.confirm(
      `確定要將「${product.title}」的庫存${action} ${Math.abs(amount)} 份？`
    )) {
      return
    }

    submittingRef.current = true
    setSavingId(product.id)
    setMessage('')

    try {
      const updatedProduct = await adjustAdminProductStock(
        product.id,
        amount
      )

      // 使用後端回傳結果，不自行再次加減庫存
      setProducts(current =>
        current.map(item =>
          item.id === updatedProduct.id
            ? updatedProduct
            : item
        )
      )

      setAdjustments(current => ({
        ...current,
        [product.id]: ''
      }))

      setMessage(
        `「${updatedProduct.title}」調整成功，庫存為 ${updatedProduct.stock} 份。`
      )
    } catch (error) {
      setNeedsReload(true)

      setMessage(
        `${error.message || '庫存調整未能確認結果'}。` +
        '請先按「重新載入」確認目前庫存，再決定是否需要再次調整。'
      )
    } finally {
      submittingRef.current = false
      setSavingId(null)
    }
  }

  async function handleUpdateActive(product) {
    if (
      submittingRef.current ||
      isLoading ||
      needsReload
    ) {
      return
    }

    if (typeof product.active !== 'boolean') {
      setNeedsReload(true)
      setMessage('商品狀態不正確，請重新載入。')
      return
    }

    const nextActive = !product.active
    const action = nextActive ? '上架' : '下架'

    if (!window.confirm(
      `確定要${action}「${product.title}」？`
    )) {
      return
    }

    submittingRef.current = true
    setSavingId(product.id)
    setMessage('')

    try {
      const updatedProduct = await updateAdminProductActive(
        product.id,
        nextActive
      )

      // 使用後端回傳的商品資料更新畫面
      setProducts(current =>
        current.map(item =>
          item.id === updatedProduct.id
            ? updatedProduct
            : item
        )
      )

      setMessage(
        `「${updatedProduct.title}」已${updatedProduct.active ? '上架' : '下架'}。`
      )
    } catch (error) {
      setNeedsReload(true)

      setMessage(
        `${error.message || '商品上下架未能確認結果'}。` +
        '請先按「重新載入」確認目前狀態。'
      )
    } finally {
      submittingRef.current = false
      setSavingId(null)
    }
  }

    async function handleUpdatePrice(product) {
    if (
      submittingRef.current ||
      isLoading ||
      needsReload
    ) {
      return
    }

    const input = priceInputs[product.id] ?? ''
    const price = Number(input)

    if (
      input.trim() === '' ||
      !Number.isInteger(price) ||
      price < 0 ||
      price > 2147483647
    ) {
      setMessage('請輸入 0 到 2147483647 之間的整數單價。')
      return
    }

    if (!window.confirm(
      `確定要將「${product.title}」的單價設定為 NT$ ${price.toLocaleString('zh-TW')}？`
    )) {
      return
    }

    submittingRef.current = true
    setSavingId(product.id)
    setMessage('')

    try {
      const updatedProduct = await updateAdminProductPrice(
        product.id,
        price
      )

      setProducts(current =>
        current.map(item =>
          item.id === updatedProduct.id
            ? updatedProduct
            : item
        )
      )

      setPriceInputs(current => ({
        ...current,
        [product.id]: ''
      }))

      setMessage(
        `「${updatedProduct.title}」單價已更新為 NT$ ` +
        `${updatedProduct.price.toLocaleString('zh-TW')}。`
      )
    } catch (error) {
      setNeedsReload(true)

      setMessage(
        `${error.message || '商品單價修改未能確認結果'}。` +
        '請先按「重新載入」確認目前價格。'
      )
    } finally {
      submittingRef.current = false
      setSavingId(null)
    }
  }

    

  return (
    <main className="admin-products-page">
      <section className="admin-products-heading">
        <h1>商品管理</h1>
        <p>查看所有商品的單價、庫存與上下架狀態。</p>

        <button
          type="button"
          disabled={isLoading || savingId !== null}
          onClick={() => {
            setMessage('')
            setReloadKey(value => value + 1)
          }}
        >
          {isLoading ? '載入中…' : '重新載入'}
        </button>
      </section>

      <p>
        調整數量：正數代表補貨，負數代表減少庫存。
        下架商品也可以調整。
      </p>

      {message && (
        <p role="status" aria-live="polite">
          {message}
        </p>
      )}

      {error && (
        <p role="alert">
          {error}
        </p>
      )}

      {isLoading ? (
        <p role="status">正在取得商品資料…</p>
      ) : !error && (
        products.length === 0 ? (
          <p>目前沒有商品。</p>
        ) : (
          <div
            className="admin-products-table-wrapper"
            style={{ overflowX: 'auto' }}
          >
            <table className="admin-products-table">
              <caption>商品列表，包含已下架商品</caption>

              <thead>
                <tr>
                  <th scope="col">編號</th>
                  <th scope="col">商品名稱</th>
                  <th scope="col">分類</th>
                  <th scope="col">售價</th>
                  <th scope="col">修改單價</th>
                  <th scope="col">庫存</th>
                  <th scope="col">狀態</th>
                  <th scope="col">調整庫存</th>
                </tr>
              </thead>

              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.title}</td>
                    <td>{product.category || '未分類'}</td>
                    <td>
                      NT$ {product.price.toLocaleString('zh-TW')}
                    </td>

                    <td>
                      <form
                        className="admin-product-price-form"
                        onSubmit={event => {
                          event.preventDefault()
                          handleUpdatePrice(product)
                        }}
                      >
                        <input
                          type="number"
                          min="0"
                          max="2147483647"
                          step="1"
                          required
                          aria-label={`${product.title}的新單價`}
                          placeholder="輸入新單價"
                          value={priceInputs[product.id] ?? ''}
                          disabled={
                            savingId !== null ||
                            isLoading ||
                            needsReload
                          }
                          onChange={event => {
                            const value = event.target.value

                            setPriceInputs(current => ({
                              ...current,
                              [product.id]: value
                            }))
                          }}
                        />

                        <button
                          type="submit"
                          disabled={
                            savingId !== null ||
                            isLoading ||
                            needsReload
                          }
                        >
                          {savingId === product.id
                            ? '處理中…'
                            : '修改單價'}
                        </button>
                      </form>
                    </td>
                    <td>
                      {product.stock === 0
                        ? '0（售完）'
                        : product.stock}
                    </td>
                    <td>
                      <div className="admin-product-active">
                        <span>
                          {product.active ? '上架中' : '已下架'}
                        </span>

                        <button
                          type="button"
                          disabled={
                            savingId !== null ||
                            isLoading ||
                            needsReload
                          }
                          onClick={() => handleUpdateActive(product)}
                        >
                          {savingId === product.id
                            ? '處理中…'
                            : product.active
                              ? '下架'
                              : '上架'}
                        </button>
                      </div>
                    </td>
                    <td>
                      <form
                        onSubmit={event => {
                          event.preventDefault()
                          handleAdjustStock(product)
                        }}
                      >
                        <input
                          type="number"
                          step="1"
                          min="-2147483648"
                          max="2147483647"
                          required
                          aria-label={`${product.title}的庫存調整數量`}
                          placeholder="例如 20 或 -3"
                          value={adjustments[product.id] ?? ''}
                          disabled={
                            savingId !== null ||
                            isLoading ||
                            needsReload
                          }
                          onChange={event => {
                            const value = event.target.value

                            setAdjustments(current => ({
                              ...current,
                              [product.id]: value
                            }))
                          }}
                        />

                        <button
                          type="submit"
                          disabled={
                            savingId !== null ||
                            isLoading ||
                            needsReload
                          }
                        >
                          {savingId === product.id
                            ? '處理中…'
                            : '送出'}
                        </button>
                      </form>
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

export default AdminProducts