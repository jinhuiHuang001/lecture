package com.example.fraud.service;

import com.example.fraud.dto.ResultDto;
import java.util.List;

public interface ResultService {
    ResultDto createResult(ResultDto result);

    ResultDto getResultById(String id);

    List<ResultDto> getAllResults();

    List<ResultDto> getResultsByTaskId(String taskId);

    ResultDto updateResult(String id, ResultDto resultDetails);

    void deleteResult(String id);
}
