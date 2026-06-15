package com.analytics.backend.service;

import com.analytics.backend.entity.Plan;
import com.analytics.backend.repository.PlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class PlanService {

    @Autowired
    private PlanRepository planRepository;

    public List<Plan> getActivePlans() {
        return planRepository.findByIsActive(true);
    }

    public List<Plan> getAllPlans() {
        return planRepository.findAll();
    }

    public Optional<Plan> getPlanById(Integer id) {
        return planRepository.findById(id);
    }

    public Plan createPlan(Plan plan) {
        return planRepository.save(plan);
    }

    public Plan updatePlan(Integer id, Plan updatedPlan) {
        return planRepository.findById(id).map(plan -> {
            plan.setName(updatedPlan.getName());
            plan.setDescription(updatedPlan.getDescription());
            plan.setPrice(updatedPlan.getPrice());
            plan.setDuration(updatedPlan.getDuration());
            plan.setFeatures(updatedPlan.getFeatures());
            plan.setIsActive(updatedPlan.getIsActive());
            return planRepository.save(plan);
        }).orElseThrow(() -> new RuntimeException("Plan not found!"));
    }

    public Plan togglePlan(Integer id) {
        return planRepository.findById(id).map(plan -> {
            plan.setIsActive(!plan.getIsActive());
            return planRepository.save(plan);
        }).orElseThrow(() -> new RuntimeException("Plan not found!"));
    }

    public void deletePlan(Integer id) {
        planRepository.deleteById(id);
    }
}
