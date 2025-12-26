package enity;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDateTime;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

@Entity
@Cacheable // Включает стандартный JPA кэш
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@Table(name = "points")
public class Point implements Serializable {
	private static final long serialVersionUID = -2710956307224953850L;
	
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(name = "x_value", nullable = false)
    private String x;
	
	@Column(name = "y_value", nullable = false)
    private String y;
    
    @Column(name = "r_value", nullable = false)
    private String r;
    
    @Column(nullable = false)
    private Boolean hit;
    
    @Column(name = "check_time", nullable = false)
    private LocalDateTime checkTime;
    
    @Column(name = "execution_time")
    private Long executionTime;
    
    public Point() {}
    
    public Point(String x, String y, String r, Boolean hit) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.checkTime = LocalDateTime.now();
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getX() { return x; }
    public void setX(String x) { this.x = x; }
    
    public String getY() { return y; }
    public void setY(String y) { this.y = y; }
    
    public String getR() { return r; }
    public void setR(String r) { this.r = r; }
    
    public Boolean getHit() { return hit; }
    public void setHit(Boolean hit) { this.hit = hit; }
    
    public LocalDateTime getCheckTime() { return checkTime; }
    public void setCheckTime(LocalDateTime checkTime) { this.checkTime = checkTime; }
    
    public Long getExecutionTime() { return executionTime; }
    public void setExecutionTime(Long executionTime) { this.executionTime = executionTime; }
}