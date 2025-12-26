package beans;

import javax.faces.bean.ManagedBean;
import javax.faces.bean.RequestScoped;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@SuppressWarnings("deprecation")
@ManagedBean(name = "timeBean")
@RequestScoped
public class TimeBean implements Serializable {
	private static final long serialVersionUID = 1347614460949439556L;

	public String getCurrentDateTime() {
		DateTimeFormatter formatter = DateTimeFormatter
            .ofPattern("dd MMMM yyyy, HH:mm:ss")
            .withLocale(new java.util.Locale("ru"));
        
        return LocalDateTime.now().format(formatter);
    }
}