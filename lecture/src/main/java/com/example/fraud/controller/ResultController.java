package com.example.fraud.controller;

import com.example.fraud.dto.ResultDto;
import com.example.fraud.service.ResultService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fraud/results")
@CrossOrigin(originPatterns = "*", allowCredentials = "true", maxAge = 3600)
public class ResultController {

    @Autowired
    private ResultService resultService;

    @PostMapping
    public ResponseEntity<ResultDto> createResult(@RequestBody ResultDto result) {
        ResultDto createdResult = resultService.createResult(result);
        return ResponseEntity.ok(createdResult);
    }

    @GetMapping("/{taskId}")
    public ResponseEntity<List<ResultDto>> getResultsByTaskId(@PathVariable String taskId) {
        List<ResultDto> results = resultService.getResultsByTaskId(taskId);
        return ResponseEntity.ok(results);
    }

    @GetMapping
    public ResponseEntity<List<ResultDto>> getAllResults() {
        List<ResultDto> results = resultService.getAllResults();
        return ResponseEntity.ok(results);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResultDto> updateResult(@PathVariable String id, @RequestBody ResultDto resultDetails) {
        ResultDto updatedResult = resultService.updateResult(id, resultDetails);
        if (updatedResult != null) {
            return ResponseEntity.ok(updatedResult);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResult(@PathVariable String id) {
        resultService.deleteResult(id);
        return ResponseEntity.ok().build();
    }
}
