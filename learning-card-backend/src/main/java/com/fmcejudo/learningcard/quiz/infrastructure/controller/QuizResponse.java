package com.fmcejudo.learningcard.quiz.infrastructure.controller;

import com.fmcejudo.learningcard.quiz.domain.model.Correct;
import com.fmcejudo.learningcard.quiz.domain.model.OptionChoice;
import com.fmcejudo.learningcard.quiz.domain.model.Question;import com.fmcejudo.learningcard.quiz.domain.model.Quiz;

import java.util.List;

record QuizResponse (List<QuestionDTO> questions){

    public static QuizResponse from(Quiz quiz) {
        return new QuizResponse(quiz.getQuestions().stream().map(QuestionDTO::from).toList());
    }

}

record QuestionDTO(String id, String prompt, String type, List<OptionDTO> options) {

    static QuestionDTO from(Question question) {
        return new QuestionDTO(
                question.questionId().id(),
                question.prompt().message(),
                question.interaction().questionType().value(),
                question.interaction().options().stream().map(OptionDTO::from).toList()
        );
    }
}

record OptionDTO(String id, String type, String text, boolean correct) {

    static OptionDTO from(OptionChoice optionChoice) {
        return new OptionDTO(
                optionChoice.id().id(),
                optionChoice.optionType().value(),
                optionChoice.text().message(),
                optionChoice.correct().equals(Correct.TRUE)
        );
    }
}
