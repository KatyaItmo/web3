package beans;

import javax.faces.bean.ManagedBean;
import javax.faces.bean.SessionScoped;
import javax.ejb.EJB;

import service.PointService;

import java.io.Serializable;

@SuppressWarnings("deprecation")
@ManagedBean(name = "requestBean")
@SessionScoped
public class RequestBean implements Serializable {
	private static final long serialVersionUID = -3727912598120715106L;

	private String selectedX;
	private String[] selectedXValues;
    private String y = "0";
    private String r = "1";
    
    @EJB
    private PointService pointService;
    
    public void checkPoints() {
    	selectedXValues = parseXString();
        if (selectedXValues == null || selectedXValues.length == 0) {
            return;
        }
        
        for (String xValue : selectedXValues) {
            pointService.checkAndSavePoint(xValue, y, r, false);
        }
    }
    
    public String getSelectedX() {
        return selectedX;
    }
    
    public void setSelectedX(String selectedX) {
    	this.selectedX = selectedX;
    }
    
    private String[] parseXString() {
    	if (selectedX == null) {
            return new String[0];
        }
    	
    	String clean = selectedX.trim();
    	if (clean.isEmpty()) {
            return new String[0];
        }
    	
    	String[] values = clean.split(",");
    	
    	for (int i = 0; i < values.length; i++) {
            values[i] = values[i].trim();
        }
    	return values;
    }
    
    public String[] getSelectedXValues() {
        return selectedXValues;
    }
    
    public void setSelectedXValues(String[] selectedXValues) {
        this.selectedXValues = selectedXValues;
    }

    public String getY() { return y; }
    public void setY(String y) { this.y = y; }
    
    public String getR() { return r; }
    public void setR(String r) { this.r = r; }
    
    
    public void selectR(String rValue) {
        this.r = rValue;
    }
}
