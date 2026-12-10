package demo.usercart.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import demo.usercart.dao.ProductDao;
import demo.usercart.dto.AdjustProductStockRequest;
import demo.usercart.dto.AdminProductResponse;
import demo.usercart.dto.UpdateProductActiveRequest;
import demo.usercart.dto.UpdateProductPriceRequest;
import demo.usercart.exception.ProductNotFoundException;
import demo.usercart.model.Product;

@Service
@Transactional(readOnly = true)
public class AdminProductServiceImpl implements AdminProductService {

    private final ProductDao productDao;

    public AdminProductServiceImpl(
            @Qualifier("ProductDaoMybatis") ProductDao productDao
    ) {
        this.productDao = productDao;
    }

    @Override
    public List<AdminProductResponse> getProducts() {
        return productDao.findAll()
                .stream()
                .map(AdminProductResponse::from)
                .toList();
    }

    @Override
    public AdminProductResponse getProductById(Integer id) {
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "商品編號必須是正整數"
            );
        }

        Product product = productDao.findById(id);

        if (product == null) {
            throw new ProductNotFoundException(
                    "找不到商品，編號：" + id
            );
        }

        return AdminProductResponse.from(product);
    }
    
    @Override
    @Transactional
    public AdminProductResponse adjustStock(
            Integer id,
            AdjustProductStockRequest request
    ) {
        // 1. 檢查商品編號
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "商品編號必須是正整數"
            );
        }

        // 2. 檢查調整數量
        if (request == null || request.adjustment() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "請填寫庫存調整數量"
            );
        }

        int adjustment = request.adjustment();

        if (adjustment == 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "庫存調整數量不能為 0"
            );
        }

        // 3. 由資料庫依目前庫存檢查並直接增減
        int updatedRows = productDao.adjustStockIfValid(
                id,
                adjustment
        );

        // 4. 沒有成功更新
        if (updatedRows == 0) {
            Product existingProduct = productDao.findById(id);

            if (existingProduct == null) {
                throw new ProductNotFoundException(
                        "找不到商品，編號：" + id
                );
            }

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "庫存調整失敗：調整後不可小於 0 或超過上限，"
                            + "且原有庫存必須有效，請重新載入後確認"
            );
        }

        // 商品編號是主鍵，正常只能更新一筆
        if (updatedRows != 1) {
            throw new IllegalStateException(
                    "庫存更新筆數異常，商品編號：" + id
            );
        }

        // 5. 取得調整後的商品資料
        Product updatedProduct = productDao.findById(id);

        if (updatedProduct == null) {
            throw new IllegalStateException(
                    "調整庫存後無法取得商品，編號：" + id
            );
        }

        return AdminProductResponse.from(updatedProduct);
    }
    
    @Override
    @Transactional
    public AdminProductResponse updateActive(
            Integer id,
            UpdateProductActiveRequest request
    ) {
        // 1. 檢查商品編號
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "商品編號必須是正整數"
            );
        }

        // 2. 必須明確提供上架或下架狀態
        if (request == null || request.active() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "請指定商品的上下架狀態"
            );
        }

        boolean active = request.active();

        // 3. 直接更新指定商品，不先依舊狀態決定是否略過
        int updatedRows = productDao.updateActive(id, active);

        // 商品編號是主鍵，正常更新筆數只能是 0 或 1
        if (updatedRows < 0 || updatedRows > 1) {
            throw new IllegalStateException(
                    "商品上下架更新筆數異常，商品編號：" + id
            );
        }

        // 4. 查詢更新後的商品
        Product product = productDao.findById(id);

        if (product == null) {
            throw new ProductNotFoundException(
                    "找不到商品，編號：" + id
            );
        }

        // 5. 確認結果符合要求
        if (product.isActive() != active) {
            throw new IllegalStateException(
                    "商品上下架狀態更新異常，商品編號：" + id
            );
        }

        return AdminProductResponse.from(product);
    }
    
    @Override
    @Transactional
    public AdminProductResponse updatePrice(
            Integer id,
            UpdateProductPriceRequest request
    ) {
        // 1. 檢查商品編號
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "商品編號必須是正整數"
            );
        }

        // 2. 檢查是否提供價格
        if (request == null || request.price() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "請填寫商品單價"
            );
        }

        if (request.price().signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "商品單價不可小於 0"
            );
        }

        // 3. 價格必須是整數元，且在 int 範圍內
        int price;

        try {
            price = request.price().intValueExact();
        } catch (ArithmeticException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "商品單價必須是 0 到 2147483647 之間的整數",
                    e
            );
        }

        // 4. 更新目前商品單價
        int updatedRows = productDao.updatePrice(id, price);

        if (updatedRows < 0 || updatedRows > 1) {
            throw new IllegalStateException(
                    "商品單價更新筆數異常，商品編號：" + id
            );
        }

        // 5. 查詢並確認更新結果
        Product product = productDao.findById(id);

        if (product == null) {
            throw new ProductNotFoundException(
                    "找不到商品，編號：" + id
            );
        }

        if (Double.compare(product.getPrice(), (double) price) != 0) {
            throw new IllegalStateException(
                    "商品單價更新結果異常，商品編號：" + id
            );
        }

        return AdminProductResponse.from(product);
    }
}