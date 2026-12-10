import { useEffect, useRef, useState } from 'react'
import {
  refreshLogin,
  logout,
  fetchCurrentUser,
  fetchProductById
} from './api/ApiService'

import Navbar from './components/Navbar'
import Login from './components/Login'
import Products from './components/Products'
import Cart from './components/Cart'
import Orders from './components/Orders'
import Footer from './components/Footer'
import Register from './components/Register'
import Reviews from './components/Reviews'
import Checkout from './components/Checkout'
import AdminDashboard from './components/AdminDashboard'



import './bakery.css'


function App() {

  // 目前顯示哪一個頁面
  const [currentPage, setCurrentPage] = useState('home')

  const [category, setCategory] = useState("all");

  // 是否已登入
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  // 登入者帳號
  const [username, setUsername] = useState('')

  // 尚未確認會員角色時，保持 null
  const [role, setRole] = useState(null)

  // 由登入狀態與角色推導，不另外保存一份 state
  const isAdmin = isLoggedIn && role === 'ADMIN'

  // 購物車
  const [cart, setCart] = useState([])

  // 提供畫面顯示更新狀態
  const [isRefreshingCart, setIsRefreshingCart] = useState(false)

  // 防止連續點擊造成重複請求
  const refreshingCartRef = useRef(false)

  // 網頁載入時，先確認是否能恢復登入
  const [authLoading, setAuthLoading] = useState(true)

  // 記錄恢復登入時的錯誤
  const [authError, setAuthError] = useState('')

  // 重新嘗試恢復登入的次數
  const [authRetry, setAuthRetry] = useState(0)

  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant"
    });
  }, [currentPage]);
  

  useEffect(() => {
  let active = true

  async function restoreLogin() {
    setAuthLoading(true)
    setAuthError('')

    // 清除舊版登入留下的瀏覽器儲存資料
    localStorage.removeItem('token')
    sessionStorage.removeItem('username')

    try {
      // 先換發 Access Token
      await refreshLogin()

      if (!active) return

      // 再取得資料庫中的會員資料與角色
      const currentUser = await fetchCurrentUser()

      if (!active) return

      setUsername(currentUser.username)
      setRole(currentUser.role)
      setIsLoggedIn(true)
    } catch (error) {
      if (!active) return

      setIsLoggedIn(false)
      setUsername('')
      setRole(null)

      // 沒有 Cookie 或登入到期，是一般未登入狀態
      // 其他錯誤，例如網路中斷，顯示提示
      if (error.message !== '登入已失效，請重新登入') {
        setAuthError('目前無法確認登入狀態，請重試或前往登入。')
      }
    } finally {
      if (active) {
        setAuthLoading(false)
      }
    }
  }

  restoreLogin()

  return () => {
    active = false
  }
}, [authRetry])

  // =========================
  // 登入成功
  // =========================
async function handleLoginSuccess() {
  // 取得會員資訊前，先清除舊的身分狀態
  setIsLoggedIn(false)
  setUsername('')
  setRole(null)

  // login() 已將 Access Token 存入 ApiService
  const currentUser = await fetchCurrentUser()

  setUsername(currentUser.username)
  setRole(currentUser.role)
  setIsLoggedIn(true)
  setAuthError('')
  setCurrentPage('home')
}

async function handleLogout() {
  if (isLoggingOut) return

  setIsLoggingOut(true)

  try {
    // 撤銷後端 Refresh Token、清除 Cookie 與記憶體 token
    await logout()

    // 清除會員畫面狀態
    setIsLoggedIn(false)
    setUsername('')
    setRole(null)
    setAuthError('')

    // 清空目前購物車，避免下一個登入者看到前一人的內容
    setCart([])

    // 清除舊版登入資料
    localStorage.removeItem('token')
    sessionStorage.removeItem('username')

    setCurrentPage('home')

    alert('已登出')
  } catch (error) {
    // 後端登出失敗時，不顯示登出成功
    alert(error.message || '登出失敗，請稍後再試')
  } finally {
    setIsLoggingOut(false)
  }
}


  // =========================
  // 加入購物車
  // =========================
  function addToCart(product, quantity) {
    const addQuantity = Number(quantity)
    const stock = product.stock

    // 1. 檢查商品與輸入數量
    if (product.active !== true) {
      alert(`「${product.title}」已下架，請重新整理商品列表`)
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      alert(`「${product.title}」庫存資料異常，請重新整理後再試`)
      return
    }

    if (!Number.isInteger(addQuantity) || addQuantity < 1) {
      alert('購買數量必須是大於 0 的整數')
      return
    }

    if (stock === 0) {
      alert(`「${product.title}」已售完`)
      return
    }

    // 2. 查詢購物車中已有的數量
    const existingItem = cart.find(
      item => item.id === product.id
    )

    const existingQuantity = existingItem
      ? Number(existingItem.quantity)
      : 0

    if (!Number.isInteger(existingQuantity) || existingQuantity < 0) {
      alert('購物車數量資料異常，請移除該商品後重新加入')
      return
    }

    // 3. 檢查合併後是否超過庫存
    const totalQuantity = existingQuantity + addQuantity

    if (totalQuantity > stock) {
      const remaining = Math.max(0, stock - existingQuantity)

      alert(
        `「${product.title}」庫存不足：\n` +
        `目前顯示庫存：${stock} 份\n` +
        `購物車已有：${existingQuantity} 份\n` +
        `本次想加入：${addQuantity} 份\n` +
        `最多還能加入：${remaining} 份` +
        (
          existingQuantity > stock
            ? '\n購物車原有數量已超過目前顯示庫存，請先減少數量。'
            : ''
        )
      )

      return
    }

    // 4. 建立更新後的購物車
    const nextCart = existingItem
      ? cart.map(item =>
        item.id === product.id
          ? {
              ...item,
              ...product,
              quantity: totalQuantity
            }
          : item
        )
      : [
          ...cart,
          {
            ...product,
            quantity: addQuantity
          }
        ]

    setCart(nextCart)

    alert(`已將「${product.title}」${addQuantity} 份加入購物車`)
  }


  // =========================
  // 移除購物車商品
  // =========================
  function removeFromCart(index) {

    setCart(prev =>
      prev.filter(
        (_, i) => i !== index
      )
    )
  }


  // =========================
  // 清空購物車
  // =========================
  function clearCart() {
    setCart([])
  }


  // =========================
  // 購物車總數
  // =========================
  const cartCount = cart.reduce(
    (sum, item) =>
      sum + item.quantity,
    0
  )

  // =========================
  // 購物車數量更改
  // =========================
  function updateCartQuantity(productId, change) {
  // 目前只接受按鈕的 +1 或 -1
  if (change !== 1 && change !== -1) {
    return
  }

  const target = cart.find(item => item.id === productId)

  if (!target) {
    return
  }

  const currentQuantity = Number(target.quantity)

  if (!Number.isInteger(currentQuantity) || currentQuantity < 1) {
    alert('購物車數量資料異常，請移除該商品後重新加入')
    return
  }

  const nextQuantity = currentQuantity + change

  // 減到零的移除確認，由 Cart.jsx 處理
  if (nextQuantity < 1) {
    return
  }

  // 只有增加數量時，才檢查上架狀態與庫存
  if (change === 1) {
    if (target.active !== true) {
      alert(`「${target.title}」目前不可增加數量，請重新確認商品狀態`)
      return
    }

    const stock = target.stock

    if (!Number.isInteger(stock) || stock < 0) {
      alert(`「${target.title}」庫存資料異常，請重新載入商品資料`)
      return
    }

    if (nextQuantity > stock) {
      alert(
        `「${target.title}」無法再增加：\n` +
        `目前顯示庫存：${stock} 份\n` +
        `購物車已有：${currentQuantity} 份\n` +
        `目前最多可購買：${stock} 份`
      )
      return
    }
  }

  setCart(
    cart.map(item =>
      item.id === productId
        ? { ...item, quantity: nextQuantity }
        : item
    )
  )
}

async function refreshCartProducts() {
  if (refreshingCartRef.current || cart.length === 0) {
    return
  }

  refreshingCartRef.current = true
  setIsRefreshingCart(true)

  // 保存查詢開始時的購物車項目
  const snapshot = cart

  try {
    // 查詢各商品目前的資料
    const results = await Promise.all(
      snapshot.map(async item => ({
        originalItem: item,
        product: await fetchProductById(item.id)
      }))
    )

    // 以原項目物件作為對應，避免覆蓋查詢期間的修改
    const latestByItem = new Map(
      results.map(result => [
        result.originalItem,
        result.product
      ])
    )

    setCart(currentCart =>
      currentCart.map(item => {
        // 查詢期間新增或修改的項目，保留目前版本
        if (!latestByItem.has(item)) {
          return item
        }

        const latestProduct = latestByItem.get(item)

        // 已下架或不存在：保留項目與數量，標記不可購買
        if (latestProduct === null) {
          return {
            ...item,
            active: false
          }
        }

        // 更新商品資料，但保留客戶選購的數量
        return {
          ...item,
          ...latestProduct,
          quantity: item.quantity
        }
      })
    )
  } catch (error) {
    // 任一查詢失敗，就不套用這批更新
    alert(
      error.message ||
      '更新購物車商品資料失敗，請稍後再試'
    )
  } finally {
    refreshingCartRef.current = false
    setIsRefreshingCart(false)
  }
}

function handleGoToCheckout() {
  if (cart.length === 0) {
    alert('購物車是空的！')
    return
  }

  if (!isLoggedIn) {
    alert('請先登入後再結帳')
    setCurrentPage('login')
    return
  }

  setCurrentPage('checkout')
}

function handleCheckoutSuccess(order) {
  // 後端確認建立成功後，才清空購物車
  setCart([])

  alert(
    `訂單 #${order.id} 已送出！\n` +
    `含運費總金額：NT$ ${Number(order.totalPrice).toLocaleString('zh-TW')}\n` +
    '付款狀態：待付款'
  )

  setCurrentPage('orders')
}


  return (
    <>

      {/* 上方固定導覽列 */}
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        setCategory={setCategory}
        isLoggedIn={isLoggedIn}
        username={username}
        isAdmin={isAdmin}
        cartCount={cartCount}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />


      {/* =========================
          首頁
      ========================= */}

      {currentPage === 'home' && (

        <main className="home-page">

          <section className="home-banner">

            <div className="home-banner-content">

              <p className="home-small-title">
                DAILY BAKERY
              </p>

              <h1>
                每一天，都值得一份麵包
              </h1>

              <p>
                潘媽媽烘焙坊，堅持健康無添加的手作。
              </p>

              <button
                className="home-products-button"
                onClick={() =>
                  setCurrentPage('products')
                }
              >
                查看商品
              </button>

            </div>

          </section>

        </main>

      )}


      {/* =========================
          登入
      ========================= */}

      {/* 登入 */}
      {currentPage === 'login' && (

      <Login
        onLoginSuccess={handleLoginSuccess}
        setCurrentPage={setCurrentPage}
      />

      )}


      {/* 加入會員 */}
      {currentPage === 'register' && (

        <Register
          setCurrentPage={setCurrentPage}
        />

      )}

      {/* =========================
          商品列表
      ========================= */}

      {currentPage === 'products' && (

        <Products
          addToCart={addToCart}
          category={category}
        />

      )}


      {/* =========================
          購物車
      ========================= */}

      {currentPage === 'cart' && (

        <div className="page-container">

          <Cart
            cart={cart}
            removeFromCart={removeFromCart}
            clearCart={clearCart}
            isLoggedIn={isLoggedIn}
            username={username}
            updateCartQuantity={updateCartQuantity}
            onCheckout={handleGoToCheckout}
            onRefreshProducts={refreshCartProducts}
            isRefreshingCart={isRefreshingCart}
          />

        </div>

      )}

      {/* 結帳頁 */}
      {currentPage === 'checkout' && (
        <div className="page-container">
          <Checkout
            cart={cart}
            isLoggedIn={isLoggedIn}
            onBack={() => setCurrentPage('cart')}
            onLogin={() => setCurrentPage('login')}
            onSuccess={handleCheckoutSuccess}
          />
       </div>
      )}


      {/* =========================
          訂單
      ========================= */}

      {currentPage === 'orders' && (

        <div className="page-container">

          <Orders
            isLoggedIn={isLoggedIn}
            username={username}
          />

        </div>

      )}

      {/* 公開評論頁 */}
      {currentPage === 'reviews' && (
        <div className="page-container">
          <Reviews />
        </div>
      )}

      {/* 管理後台 */}
      {currentPage === 'admin' && (
        isAdmin ? (
          <AdminDashboard key={username} />
        ) : (
          <main className="admin-products-page">
            <h1>無法進入管理頁面</h1>

            <p role="alert">
              {isLoggedIn
                ? '您的帳號沒有管理員權限。'
                : '請先登入管理員帳號。'}
            </p>

            <button
              type="button"
              onClick={() =>
                setCurrentPage(isLoggedIn ? 'home' : 'login')
              }
            >
              {isLoggedIn ? '返回首頁' : '前往登入'}
            </button>
          </main>
        )
      )} 


      {/* 下方 Footer */}
      <Footer />

      </>  
  )

  
}

export default App