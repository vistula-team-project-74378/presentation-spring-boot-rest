package pl.vistula.orders.info;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/info")
public class InfoController {

    private final String applicationName;
    private final String version;
    private final List<String> teamStudentIds;

    public InfoController(
            @Value("${spring.application.name}") String applicationName,
            @Value("${app.version}") String version,
            @Value("${app.team-ids}") String teamIds) {
        this.applicationName = applicationName;
        this.version = version;
        this.teamStudentIds = Arrays.stream(teamIds.split(","))
                .map(String::trim)
                .filter(id -> !id.isEmpty())
                .toList();
    }

    @GetMapping
    public Map<String, Object> getInfo() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("topicId", "A11");
        response.put("topic", "Spring Boot: Building a Complete REST Application");
        response.put("applicationName", applicationName);
        response.put("version", version);
        response.put("teamStudentIds", teamStudentIds);
        return response;
    }
}
