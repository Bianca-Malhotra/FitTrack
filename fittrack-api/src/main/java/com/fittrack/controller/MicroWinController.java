package com.fittrack.controller;

import com.fittrack.dto.microwin.MicroWinResponse;
import com.fittrack.service.MicroWinService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/micro-wins")
public class MicroWinController {

    private final MicroWinService microWinService;

    public MicroWinController(MicroWinService microWinService) {
        this.microWinService = microWinService;
    }

    @GetMapping
    public MicroWinResponse getMicroWin() {
        return microWinService.generateMicroWin();
    }
}