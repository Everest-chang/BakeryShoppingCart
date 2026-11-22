package demo.usercart.service;

import demo.usercart.model.User;

public interface AuthService {

    /**
     * 驗證 JWT，並確認會員存在且帳號仍啟用。
     *
     * 適用於：結帳、個人訂單、評論等需要登入的操作。
     */
    User requireEnabledUser(String authorization);

    /**
     * 驗證 JWT，確認會員啟用，且角色為 ADMIN。
     *
     * 適用於：商品管理、訂單管理、會員管理等管理員操作。
     */
    User requireAdmin(String authorization);
}
