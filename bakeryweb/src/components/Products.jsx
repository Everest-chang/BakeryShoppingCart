import { useState, useEffect } from 'react'
import { fetchProducts, fetchProductsByCategory } from '../api/ApiService'


function Products({ addToCart, category }) {
  const [products, setProducts] = useState([])
  // 每個產品各自獨立的數量 state，以 productId 為 key
  const [quantities, setQuantities] = useState({})
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  // useEffect 替代 jQuery 的 document.ready + loadProducts()
  useEffect(() => {
    const loadProducts = async () => {
        try {
            let data;
            if (category === "all") {
                data = await fetchProducts();
            } else {
                data =await fetchProductsByCategory(category);
            }
      setProducts(data);// 初始化每個產品數量為 1
      setCurrentPage(1);// 每次切換分類，都從第一頁開始
      const initQty = {};
      data.forEach(p => { initQty[p.id] = 1 });
      setQuantities(initQty);
     } catch (error) {
            console.error("取得商品失敗：", error);
        }
    };
    loadProducts();
  }, [category]);

   const indexOfLastProduct = currentPage * productsPerPage;

   const indexOfFirstProduct =
    indexOfLastProduct - productsPerPage;

    const currentProducts = products.slice(
    indexOfFirstProduct,
    indexOfLastProduct
    );

    const totalPages = Math.ceil(
    products.length / productsPerPage
    );

  function handleQtyChange(productId, value) {
  // 暫存輸入文字，允許使用者先清空再輸入
  setQuantities(prev => ({
    ...prev,
    [productId]: value
  }))
}

function handleAddToCart(product) {
  const stock = product.stock
  const quantity = Number(quantities[product.id] ?? 1)

  if (product.active !== true) {
    alert(`「${product.title}」已下架，請重新整理商品列表`)
    return
  }

  if (!Number.isInteger(stock) || stock < 0) {
    alert(`「${product.title}」庫存資料異常，請重新整理後再試`)
    return
  }

  if (stock === 0) {
    alert(`「${product.title}」已售完`)
    return
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    alert('購買數量必須是大於 0 的整數')
    return
  }

  if (quantity > stock) {
    alert(
      `「${product.title}」庫存不足：` +
      `您選購 ${quantity} 份，目前最多可購買 ${stock} 份`
    )
    return
  }

  addToCart(product, quantity)
}

   return (
    <main className="products-page">

      {/* 商品頁標題 */}
      <section className="products-heading">
        <p className="products-subtitle">OUR PRODUCTS</p>
        <h1>商品列表</h1>
        <div className="title-line"></div>
      </section>


      {/* 商品列表 */}
      <section className="products-container">

        <div className="products-grid">

          {currentProducts.map(product => (

            <article
              className="product-card"
              key={product.id}
            >

              {/* 商品圖片 */}
              <div className="product-image-box">

                <img
                  src={`/api/products/${product.id}/image`}
                  alt={product.title}
                  className="product-image"
                  loading="lazy"
                />

              </div>


              {/* 商品名稱 */}
              <h2 className="product-title">
                {product.title}
              </h2>


              {/* 商品價格 */}
              <p className="product-price">
                NT$ {product.price}
              </p>

              <p className="product-stock">
              {!Number.isInteger(product.stock) || product.stock < 0
                ? '庫存資料暫時無法取得'
                : product.stock === 0
                  ? '已售完'
                  : `目前庫存：${product.stock} 份`}
              </p>


              {/* 商品數量 */}
              <div className="quantity-area">

                <span>數量</span>

                <input
                  type="number"
                  min="1"
                  max={product.stock > 0 ? product.stock : 1}
                  step="1"
                  value={quantities[product.id] ?? 1}
                  disabled={
                    product.active !== true ||
                    !Number.isInteger(product.stock) ||
                   product.stock <= 0
                  }
                 onChange={e =>
                    handleQtyChange(
                      product.id,
                      e.target.value
                    )
                  }
                />

              </div>


              {/* 加入購物車 */}
              <button
                type="button"
                className="add-cart-button"
                disabled={
                 product.active !== true ||
                 !Number.isInteger(product.stock) ||
                 product.stock <= 0
                }
               onClick={() => handleAddToCart(product)}
              >
                {product.active !== true
                  ? '已下架'
                  : !Number.isInteger(product.stock) || product.stock < 0
                    ? '暫時無法購買'
                    : product.stock === 0
                      ? '已售完'
                      : '加入購物車'}
              </button>

            </article>

          ))}
        </div>

        {/* 分頁 */}
         <div className="pagination">
           {/* 上一頁 */}
            <button
              className="page-arrow"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              ‹
            </button>
            {/* 頁碼 */}
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;

              return (
              <button
                key={pageNumber}
                className={
                  currentPage === pageNumber ? "page-number active" : "page-number"
                }
                onClick={() => {setCurrentPage(pageNumber);
                  window.scrollTo({top: 0, behavior: "smooth"});
                }}
              
              >
                {pageNumber}
              </button>
              );
            })}
            {/* 下一頁 */}
            <button
              className="page-arrow"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              ›
            </button>
          </div>
      </section>
    </main>
  )
}

export default Products
