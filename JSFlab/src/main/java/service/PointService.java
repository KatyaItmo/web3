package service;

import javax.ejb.*;

import enity.Point;
import utils.DatabaseUtil;

@Stateless
public class PointService {
	
	@EJB
	private DatabaseUtil db;
    
    public Point checkAndSavePoint(String x, String y, String r, boolean isClick) {
        long startTime = System.currentTimeMillis();
        boolean hit = AreaChecker.checkHit(x, y, r, isClick);

        Point point = new Point(x, y, r, hit);
        
        long executionTime = System.currentTimeMillis() - startTime;
        point.setExecutionTime(executionTime);
        db.savePoint(point);
        
        return point;
    }
}
