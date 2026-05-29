package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.smarthospital.entity.Hospital;

public interface HospitalRepository
        extends JpaRepository<Hospital, Long> {

    boolean existsByHospitalNameIgnoreCaseAndAddressIgnoreCase(
            String hospitalName,
            String address
    );

    List<Hospital> findByHospitalNameContainingIgnoreCase(
            String hospitalName
    );

    @Query("""
            select h from Hospital h
            where (:keyword is null or :keyword = '' or lower(h.hospitalName) like lower(concat('%', :keyword, '%')))
            and (:city is null or :city = '' or lower(h.location) like lower(concat('%', :city, '%')) or lower(h.address) like lower(concat('%', :city, '%')))
            and (:specialist is null or :specialist = '' or lower(h.specialties) like lower(concat('%', :specialist, '%')) or lower(h.services) like lower(concat('%', :specialist, '%')) or lower(h.centerType) like lower(concat('%', :specialist, '%')))
            """)
    List<Hospital> searchMarketplace(
            @Param("keyword") String keyword,
            @Param("city") String city,
            @Param("specialist") String specialist
    );

    @Query("""
            select h from Hospital h
            where (:keyword is null or :keyword = '' or lower(h.hospitalName) like lower(concat('%', :keyword, '%')))
            and (:city is null or :city = '' or lower(h.location) like lower(concat('%', :city, '%')) or lower(h.address) like lower(concat('%', :city, '%')))
            and (:specialist is null or :specialist = '' or lower(h.specialties) like lower(concat('%', :specialist, '%')) or lower(h.services) like lower(concat('%', :specialist, '%')) or lower(h.centerType) like lower(concat('%', :specialist, '%')))
            """)
    Page<Hospital> searchMarketplacePaged(
            @Param("keyword") String keyword,
            @Param("city") String city,
            @Param("specialist") String specialist,
            Pageable pageable
    );
}
