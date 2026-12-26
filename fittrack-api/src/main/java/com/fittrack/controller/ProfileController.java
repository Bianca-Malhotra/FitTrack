package com.fittrack.controller;

import com.fittrack.entity.Profile;
import com.fittrack.service.ProfileService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @PostMapping
    public Profile createProfile(@RequestBody Profile profile) {
        return profileService.saveProfile(profile);
    }

    @GetMapping("/{id}")
    public Profile getProfile(@PathVariable Long id) {
        return profileService.getProfile(id);
    }

    @GetMapping("/me")
    public Profile getMyProfile() {
        return profileService.getMyProfile();
    }

    @PutMapping("/me")
    public Profile updateMyProfile(@RequestBody Profile profile) {
        return profileService.saveProfile(profile);
    }

    @GetMapping("/test")
    public String testProfile() {
        return "Profile endpoint working";
    }
}