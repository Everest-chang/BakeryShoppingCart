package demo.usercart.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import demo.usercart.model.Product;

public interface ProductRepository extends JpaRepository<Product, Integer> {

	List<Product> findByCategory(String category);
	
	// 商品仍上架、數量合法且庫存足夠時，才扣除庫存
	@Modifying(
	        flushAutomatically = true,
	        clearAutomatically = true
	)
	@Query("""
	        UPDATE Product p
	        SET p.stock = p.stock - :quantity
	        WHERE p.id = :id
	          AND p.active = true
	          AND :quantity > 0
	          AND p.stock >= :quantity
	        """)
	int deductStockIfAvailable(
	        @Param("id") Integer id,
	        @Param("quantity") int quantity
	);

	// 只查詢圖片需要的欄位
	@Query("""
			SELECT
			    p.id AS id,
			    p.imageData AS imageData,
			    p.imageContentType AS imageContentType
			FROM Product p
			WHERE p.id = :id
			""")
	
	// 公開列表：查詢上架商品，依 ID 升冪排列
	List<Product> findByActiveTrueOrderByIdAsc();

	// 公開分類列表：查詢指定分類的上架商品
	List<Product> findByCategoryAndActiveTrueOrderByIdAsc(
	        String category
	);

	// 公開商品詳情：查詢指定的上架商品
	Optional<Product> findByIdAndActiveTrue(Integer id);
	
	Optional<ProductImageView> findImageById(@Param("id") Integer id);

	// 只替尚未存入圖片的商品寫入內容
	@Modifying(flushAutomatically = true, clearAutomatically = true)
	@Query("""
			UPDATE Product p
			SET p.imageData = :imageData,
			    p.imageContentType = :imageContentType
			WHERE p.id = :id
			  AND p.imageData IS NULL
			""")
	int saveImageIfAbsent(@Param("id") Integer id, @Param("imageData") byte[] imageData,
			@Param("imageContentType") String imageContentType);

	// 圖片查詢結果，只包含以下三個欄位
	interface ProductImageView {

		Integer getId();

		byte[] getImageData();

		String getImageContentType();
	}
	
    // 管理員調整庫存，回傳更新筆數
    @Modifying(
            flushAutomatically = true,
            clearAutomatically = true
    )
    @Query(value = """
            UPDATE products
            SET stock = CAST(stock AS SIGNED) + :adjustment
            WHERE id = :id
              AND :adjustment <> 0
              AND stock >= 0
              AND (
                  CAST(stock AS SIGNED) + :adjustment
              ) BETWEEN 0 AND 2147483647
            """, nativeQuery = true)
    int adjustStockIfValid(
            @Param("id") Integer id,
            @Param("adjustment") int adjustment
    );
    
    // 管理員設定商品上下架狀態
    @Modifying(
            flushAutomatically = true,
            clearAutomatically = true
    )
    @Query("""
            UPDATE Product p
            SET p.active = :active
            WHERE p.id = :id
            """)
    int updateActive(
            @Param("id") Integer id,
            @Param("active") boolean active
    );
    
    // 管理員設定商品單價
    @Modifying(
            flushAutomatically = true,
            clearAutomatically = true
    )
    @Query("""
            UPDATE Product p
            SET p.price = :price
            WHERE p.id = :id
            """)
    int updatePrice(
            @Param("id") Integer id,
            @Param("price") double price
    );

}
