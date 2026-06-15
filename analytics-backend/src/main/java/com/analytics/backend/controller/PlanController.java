package com.analytics.backend.controller;

import com.analytics.backend.entity.Plan;
import com.analytics.backend.service.PlanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/plans")
@CrossOrigin(origins = "*")
public class PlanController {

    @Autowired
    private PlanService planService;

    // GET active plans only (for users)
    @GetMapping
    public List<Plan> getActivePlans() {
        return planService.getActivePlans();
    }

    // GET all plans including inactive (for admin)
    @GetMapping("/all")
    public List<Plan> getAllPlans() {
        return planService.getAllPlans();
    }

    // GET plan by ID
    @GetMapping("/{id}")
    public ResponseEntity<Plan> getPlanById(@PathVariable Integer id) {
        return planService.getPlanById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    // POST create plan
    @PostMapping
    public ResponseEntity<Plan> createPlan(@RequestBody Plan plan) {
        return ResponseEntity.ok(planService.createPlan(plan));
    }

    // PUT update plan
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePlan(@PathVariable Integer id,
                                         @RequestBody Plan plan) {
        try {
            return ResponseEntity.ok(planService.updatePlan(id, plan));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // PATCH toggle plan active/inactive
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<?> togglePlan(@PathVariable Integer id) {
        try {
            return ResponseEntity.ok(planService.togglePlan(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // DELETE plan
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePlan(@PathVariable Integer id) {
        planService.deletePlan(id);
        return ResponseEntity.noContent().build();
    }
}
