package utils;

import javax.ejb.Stateless;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import enity.Point;

import java.util.ArrayList;
import java.util.List;

@Stateless // Говорит серверу, что это компонент с авто-транзакциями
public class DatabaseUtil {

    // WildFly сам найдет PointsUnit в persistence.xml и подключит к MyHSQLDS
    @PersistenceContext(unitName = "PointsUnit")
    private EntityManager em;

    public void savePoint(Point point) {
        // Транзакция начнется автоматически при входе в метод
        em.persist(point);
        // И закоммитится автоматически при выходе
    }

    public List<Point> getPointsPage(int offset, int pageSize) {
        try {
            return em.createQuery("SELECT p FROM Point p ORDER BY p.id DESC", Point.class)
                     .setFirstResult(offset)
                     .setMaxResults(pageSize)
                     .setHint("org.hibernate.cacheable", true)
                     .getResultList();
        } catch (Exception e) {
            e.printStackTrace();
            return new ArrayList<>();
        }
    }

    // Также нам понадобится метод для подсчета общего количества записей (чтобы знать, когда стоп)
    public long getPointsCount() {
        return em.createQuery("SELECT COUNT(p) FROM Point p", Long.class)
                 .getSingleResult();
    }

    public void clearAll() {
        em.createQuery("DELETE FROM Point p").executeUpdate();
    }
}