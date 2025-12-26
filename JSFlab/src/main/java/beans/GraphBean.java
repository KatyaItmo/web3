package beans;

import javax.faces.bean.ManagedBean;
import javax.faces.bean.SessionScoped;
import javax.ejb.EJB;
import service.PointService;
import java.io.Serializable;

@SuppressWarnings("deprecation")
@ManagedBean(name = "graphBean")
@SessionScoped
public class GraphBean implements Serializable {
    private static final long serialVersionUID = 1L;
    
    private String x;
    private String y;
    private String r;
    
    @EJB
    private PointService pointService;
    
    public void checkPointFromGraph() {
        if (x != null && y != null && r != null) {
            pointService.checkAndSavePoint(x, y, r, true);
        }
    }
    
    // Геттеры и сеттеры
    public String getX() { return x; }
    public void setX(String x) { this.x = x; }
    
    public String getY() { return y; }
    public void setY(String y) { this.y = y; }
    
    public String getR() { return r; }
    public void setR(String r) { this.r = r; }
}