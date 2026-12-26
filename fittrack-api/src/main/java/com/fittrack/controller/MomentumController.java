package com.fittrack.controller;

import com.fittrack.dto.MomentumResponse;
import com.fittrack.service.MomentumService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MomentumController {

    private final MomentumService momentumService;

    public MomentumController(MomentumService momentumService) {
        this.momentumService = momentumService;
    }

    @GetMapping("/api/momentum")
    public MomentumResponse getMomentum() {
        return momentumService.getMomentum();
    }
}