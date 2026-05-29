package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.Department;

public interface DepartmentRepository
        extends JpaRepository<Department, Long> {

    List<Department> findByHospitalId(Long hospitalId);
}