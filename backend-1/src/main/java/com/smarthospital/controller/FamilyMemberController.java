package com.smarthospital.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.FamilyMemberRequest;
import com.smarthospital.entity.FamilyMember;
import com.smarthospital.service.FamilyMemberService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/family")
@RequiredArgsConstructor
@CrossOrigin("*")

public class FamilyMemberController {

    private final FamilyMemberService
            familyMemberService;

    @PostMapping
    public ResponseEntity<FamilyMember>
    addFamilyMember(
            @RequestBody
            FamilyMemberRequest request
    ) {

        return ResponseEntity.ok(
                familyMemberService
                        .addFamilyMember(request)
        );
    }

    @GetMapping("/{guardianId}")
    public ResponseEntity<List<FamilyMember>>
    getFamilyMembers(
            @PathVariable Long guardianId
    ) {

        return ResponseEntity.ok(
                familyMemberService
                        .getFamilyMembers(
                                guardianId
                        )
        );
    }
}