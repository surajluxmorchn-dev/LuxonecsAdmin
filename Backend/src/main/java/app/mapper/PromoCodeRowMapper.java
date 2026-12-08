package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;

import org.springframework.jdbc.core.RowMapper;

import app.entity.PromoCode;

public class PromoCodeRowMapper implements RowMapper<PromoCode> {

    @Override
    public PromoCode mapRow(ResultSet rs, int rowNum)
            throws SQLException {

        PromoCode promo = new PromoCode();

        promo.setPromoId(rs.getLong("promo_id"));
        promo.setPromoCode(rs.getString("promo_code"));
        promo.setDiscountType(rs.getString("discount_type"));
        promo.setDiscountValue(rs.getBigDecimal("discount_value"));
        promo.setMinimumAmount(rs.getBigDecimal("minimum_amount"));
        promo.setMaximumDiscount(rs.getBigDecimal("maximum_discount"));

        promo.setValidFrom(
                rs.getTimestamp("valid_from").toLocalDateTime());

        promo.setValidUntil(
                rs.getTimestamp("valid_until").toLocalDateTime());

        promo.setUsageLimit((Integer) rs.getObject("usage_limit"));
        promo.setUsedCount((Integer) rs.getObject("used_count"));
        promo.setPromoStatus(rs.getString("promo_status"));

        return promo;
    }
}

