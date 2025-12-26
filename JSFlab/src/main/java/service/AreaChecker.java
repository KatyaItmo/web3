package service;

import java.math.BigDecimal;

public class AreaChecker {
	
	public static boolean validatePoint(String xStr, String yStr, String rStr, boolean isClick) {
        try {
        	BigDecimal x = new BigDecimal(xStr.replace(',', '.'));
            BigDecimal y = new BigDecimal(yStr.replace(',', '.'));
            BigDecimal r = new BigDecimal(rStr.replace(',', '.'));
            
        	if (isClick) {
        		boolean xValid = x.compareTo(new BigDecimal("-5")) >= 0 && 
                        x.compareTo(new BigDecimal("5")) <= 0;
        		boolean yValid = y.compareTo(new BigDecimal("-5")) >= 0 && 
                        y.compareTo(new BigDecimal("5")) <= 0;
        		boolean rValid = r.compareTo(BigDecimal.ZERO) > 0;
        		
        		return xValid && yValid && rValid;
        	} else {
        		boolean xValid = isValidX(x);
        		boolean yValid = isValidY(y);
        		boolean rValid = isValidR(r);
        		
        		return xValid && yValid && rValid;
        	}
        } catch (Exception e) {
            System.err.println("Validation error: " + e.getMessage());
            return false;
        }
    }
	
	public static boolean checkHit(String xStr, String yStr, String rStr, boolean isClick) {
        try {
        	if (!validatePoint(xStr, yStr, rStr, isClick)) return false;
        	
            BigDecimal x = new BigDecimal(xStr.replace(',', '.'));
            BigDecimal y = new BigDecimal(yStr.replace(',', '.'));
            BigDecimal r = new BigDecimal(rStr.replace(',', '.'));
            
            if (x.compareTo(BigDecimal.ZERO) >= 0 && 
                y.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal halfR = r.divide(new BigDecimal("2"));
                BigDecimal distanceSquared = x.pow(2).add(y.pow(2));
                BigDecimal radiusSquared = halfR.pow(2);
                return distanceSquared.compareTo(radiusSquared) <= 0;
            }
            
            if (x.compareTo(BigDecimal.ZERO) < 0 && 
                y.compareTo(BigDecimal.ZERO) > 0) {
                return false;
            }
            
            if (x.compareTo(BigDecimal.ZERO) < 0 && 
                y.compareTo(BigDecimal.ZERO) <= 0) {
                BigDecimal negativeR = r.negate();
                BigDecimal negativeHalfR = r.divide(new BigDecimal("2")).negate();
                return x.compareTo(negativeR) >= 0 && 
                       y.compareTo(negativeHalfR) >= 0;
            }
            
            if (x.compareTo(BigDecimal.ZERO) >= 0 && 
                y.compareTo(BigDecimal.ZERO) <= 0) {
                BigDecimal lineY = x.multiply(new BigDecimal("2")).subtract(r);
                return y.compareTo(lineY) >= 0;
            }
            
            return false;
            
        } catch (Exception e) {
            System.err.println("Ошибка проверки: " + e.getMessage());
            return false;
        }
    }
	
	public static boolean isValidR(BigDecimal r) {
        return r.equals(new BigDecimal("1")) || 
               r.equals(new BigDecimal("1.5")) || 
               r.equals(new BigDecimal("2")) || 
               r.equals(new BigDecimal("2.5")) || 
               r.equals(new BigDecimal("3"));
    }
    
    public static boolean isValidY(BigDecimal y) {
        return y.compareTo(new BigDecimal("-5")) >= 0 && 
               y.compareTo(new BigDecimal("3")) <= 0;
    }
    
    public static boolean isValidX(BigDecimal x) {
        try {
            int xInt = x.intValueExact();
            return xInt >= -5 && xInt <= 1;
        } catch (ArithmeticException e) {
            return false;
        }
    }
}
