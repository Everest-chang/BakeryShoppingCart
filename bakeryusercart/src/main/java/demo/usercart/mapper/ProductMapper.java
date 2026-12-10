package demo.usercart.mapper;

import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import demo.usercart.model.Product;

@Mapper
public interface ProductMapper {
	
	// 商品仍上架且庫存足夠時，才扣除指定數量
	// 回傳更新筆數：1 表示成功，0 表示未扣除
	int deductStockIfAvailable(
	        @Param("id") Integer id,
	        @Param("quantity") int quantity
	);

	// 商品基本資料，不讀取圖片二進位內容
	List<Product> findAll();

	Product findById(@Param("id") Integer id);

	List<Product> findByCategory(@Param("category") String category);
	
	// 公開列表：查詢全部上架商品
	List<Product> findAllActive();

	// 公開分類列表：查詢指定分類的上架商品
	List<Product> findActiveByCategory(
	        @Param("category") String category
	);

	// 公開商品詳情：查詢指定的上架商品
	Product findActiveById(
	        @Param("id") Integer id
	);

	// 查詢指定商品的圖片內容與格式
	Product findImageById(@Param("id") Integer id);

	// 將資料夾圖片轉存至資料庫
	// 只更新尚未儲存圖片的商品，避免重複轉存時覆蓋
	int saveImageIfAbsent(@Param("id") Integer id, @Param("imageData") byte[] imageData,
			@Param("imageContentType") String imageContentType);
	
    // 管理員調整庫存，回傳更新筆數
    int adjustStockIfValid(
            @Param("id") Integer id,
            @Param("adjustment") int adjustment
    );
    
    // 設定商品上下架狀態，回傳更新筆數
    int updateActive(
            @Param("id") Integer id,
            @Param("active") boolean active
    );
    
    // 設定商品單價，回傳更新筆數
    int updatePrice(
            @Param("id") Integer id,
            @Param("price") int price
    );
}