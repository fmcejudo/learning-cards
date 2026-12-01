package com.fmcejudo.learningcard.quiz.infrastructure.controller;

import com.fmcejudo.learningcard.quiz.application.port.out.QuizFinder;
import com.fmcejudo.learningcard.quiz.domain.model.Quiz;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.logging.Level;
import java.util.logging.Logger;

@RestController
@RequestMapping("/quiz")
class QuizController {

    private static final Logger log = Logger.getLogger(QuizController.class.getName());

    private final QuizFinder quizFinder;

    QuizController(QuizFinder quizFinder) {
        this.quizFinder = quizFinder;
    }

    @GetMapping("/{quizId}")
    public ResponseEntity<QuizResponse> findQuiz(@PathVariable String quizId) {
        log.log(Level.WARNING, "quiz id to find for: " +  quizId);
        Quiz quiz = quizFinder.findQuiz(quizId);
        return ResponseEntity.ok(QuizResponse.from(quiz));
    }
}
