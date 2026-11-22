


function Cart({
  cart,
  removeFromCart,
  clearCart,
  updateCartQuantity,
  onCheckout,
  isLoggedIn,
  onRefreshProducts,
  isRefreshingCart = false
}) {

  // 計算購物車總金額
  const total = cart.reduce(
    (sum, item) =>
      sum + item.price * item.quantity,
    0
  )

    // 根據目前購物車保存的商品資料，判斷是否需要調整。
  function getItemIssue(item) {
    if (item.active === false) {
      return '商品已下架或不存在，請移除後再結帳。'
    }

    if (
      item.active !== true ||
      !Number.isInteger(item.stock) ||
      item.stock < 0
    ) {
      return '尚無有效庫存資料，請更新價格與庫存。'
    }

    if (item.stock === 0) {
      return '商品已售完，請移除後再結帳。'
    }

    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      return '購買數量不正確，請移除後重新加入商品。'
    }

    if (item.quantity > item.stock) {
      return `您選購 ${item.quantity} 份，目前最多可購買 ${item.stock} 份，請減少數量。`
    }

    return ''
  }

  const hasCartIssue = cart.some(
    item => getItemIssue(item) !== ''
  )

  function handleCheckout() {
    if (isRefreshingCart) {
      return
    }

    if (hasCartIssue) {
      alert('購物車中有商品需要調整，請查看商品下方的提示。')
      return
    }

    onCheckout()
  }

  return (

    <main className="cart-page">


      {/* 頁面標題 */}
      <section className="cart-heading">

        <p className="cart-subtitle">
          SHOPPING CART
        </p>

        <h1>購物車</h1>

        <div className="title-line"></div>

      </section>


      <section className="cart-container">


        {/* 購物車沒有商品 */}
        {cart.length === 0 ? (

          <div className="empty-cart">

            <p>您的購物車目前沒有商品。</p>

          </div>

        ) : (

          <>

            <div className="cart-refresh">
              <button
                type="button"
                className="cart-clear-button"
                onClick={onRefreshProducts}
                disabled={isRefreshingCart}
              >
                {isRefreshingCart
                  ? '更新中…'
                  : '更新價格與庫存'}
              </button>

              <p>
                更新後會依最新單價重新計算小計，保留您選擇的數量。
                實際價格與庫存以送出訂單時的檢查為準。
              </p>
            </div>

            {/* 商品表頭 */}
            <div className="cart-table">

              <div className="cart-row cart-header">

                <div>商品</div>

                <div>單價</div>

                <div>數量</div>

                <div>小計</div>

                <div> </div>

              </div>


              {/* 商品列表 */}
              {cart.map((item, index) => (

                <div
                  className="cart-row"
                  key={`${item.id}-${index}`}
                >

                  {/* 商品 */}
                  <div className="cart-product">

                    <img
                      src={`/api/products/${item.id}/image`}
                      alt={item.title}
                      loading="lazy"
                    />

                    <div>
                      <span>{item.title}</span>

                      {getItemIssue(item) ? (
                        <p role="status" style={{ color: '#a33' }}>
                          {getItemIssue(item)}
                        </p>
                      ) : (
                        <p>
                          目前可購買：{item.stock} 份
                        </p>
                      )}
                    </div>

                  </div>


                  {/* 單價 */}
                  <div>
                    NT$ {item.price}
                  </div>


                  {/* 數量 */}
                  <div className="cart-quantity">
                    <button
                      type="button"
                      disabled={isRefreshingCart}
                      onClick={() => {
                        if (item.quantity === 1) {
                          if (window.confirm('確定要移除該商品')) {
                            removeFromCart(index)
                          }
                          return
                        }

                        updateCartQuantity(item.id, -1)
                      }}
                    >
                      −
                    </button>

                    <span>
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      disabled={
                        isRefreshingCart ||
                        getItemIssue(item) !== '' ||
                        item.quantity >= item.stock
                      }
                      onClick={() =>
                        updateCartQuantity(item.id, 1)
                      }
                    >
                      ＋
                    </button>
                  </div>


                  {/* 小計 */}
                  <div className="cart-subtotal">

                    NT$ {
                      item.price *
                      item.quantity
                    }

                  </div>


                  {/* 刪除 */}
                  <div>

                    <button
                      type="button"
                      disabled={isRefreshingCart}
                      className="cart-remove-button"
                      onClick={() => {
                        if (window.confirm('確定要移除該商品')) {
                          removeFromCart(index)
                        }
                      }}
                    >
                      刪除
                    </button>

                  </div>

                </div>

              ))}

            </div>


            {hasCartIssue && (
              <p role="status" style={{ color: '#a33' }}>
                請先處理商品下方的提示，再前往結帳。
              </p>
            )}


            {/* 下方總計區 */}
            <div className="cart-summary">

              <div className="cart-summary-info">

                <span>商品小計（未含運費）</span>

                <strong>
                  NT$ {total}
                </strong>

              </div>


              <div className="cart-actions">

                <button
                  className="cart-clear-button"
                  onClick={clearCart}
                >
                  清空購物車
                </button>


                <button
                  type="button"
                  className="cart-submit-button"
                  onClick={handleCheckout}
                  disabled={isRefreshingCart || hasCartIssue}
                >
                  前往結帳
                </button>

              </div>

            </div>


            {!isLoggedIn && (

              <p className="cart-login-reminder">
                ※ 送出訂單前請先登入會員。
              </p>

            )}

          </>

        )}

      </section>

    </main>
  )
}

export default Cart