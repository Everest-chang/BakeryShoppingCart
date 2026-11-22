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
}