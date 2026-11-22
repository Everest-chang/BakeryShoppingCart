package demo.usercart.service;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import demo.usercart.dao.UserDao;
import demo.usercart.model.JwtUtility;
import demo.usercart.model.User;
import demo.usercart.model.UserRole;

@Service
public class AuthServiceImpl implements AuthService {

    private final JwtUtility jwtUtility;
    private final UserDao userDao;

    public AuthServiceImpl(
            JwtUtility jwtUtility,
            @Qualifier("UserDaoMybatis") UserDao userDao
    ) {
        this.jwtUtility = jwtUtility;
        this.userDao = userDao;
    }

    @Override
    public User requireEnabledUser(String authorization) {

        // 1. 驗證 JWT，取得帳號
        String username =
                jwtUtility.extractUsernameFromAuthorization(
                        authorization
                );

        // 2. 查詢資料庫中的會員
        User user = userDao.findByUsername(username);

        // 3. 確認會員存在且仍啟用
        if (user == null || !user.isEnabled()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "登入已失效，請重新登入"
            );
        }

        return user;
    }

    @Override
    public User requireAdmin(String authorization) {

        // 1. 先完成 JWT、會員存在與啟用狀態檢查
        User user = requireEnabledUser(authorization);

        // 2. 再確認管理員角色
        if (user.getRole() != UserRole.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "此功能僅限管理員使用"
            );
        }

        return user;
    }
}
