package beans;

import javax.faces.bean.ManagedBean;
import javax.faces.bean.SessionScoped;
import javax.ejb.*;

import enity.Point;
import utils.DatabaseUtil;

import java.io.Serializable;
import java.util.List;

@SuppressWarnings("deprecation")
@ManagedBean(name = "resultBean")
@SessionScoped
public class ResultBean implements Serializable {
	private static final long serialVersionUID = -650753328025095023L;
	
	@EJB
	private DatabaseUtil db;
	
	private int currentPage = 0;
    private int pageSize = 10;

    public List<Point> getAllPoints() {
        return db.getPointsPage(currentPage * pageSize, pageSize);
    }
    
    public void nextPage() {
        if ((currentPage + 1) * pageSize < db.getPointsCount()) {
            currentPage++;
        }
    }

    public void prevPage() {
        if (currentPage > 0) {
            currentPage--;
        }
    }
    
    public void clearHistory() {
        db.clearAll();
        currentPage = 0; // Сбрасываем на первую страницу
    }

    public int getCurrentPageDisplay() {
        return currentPage + 1;
    }
}
