package com.fmcejudo.learningcard.quiz.infrastructure.file;

import com.fmcejudo.learningcard.quiz.application.port.out.QuizRepository;
import com.fmcejudo.learningcard.quiz.domain.model.Question;
import com.fmcejudo.learningcard.quiz.domain.model.Quiz;
import org.springframework.stereotype.Repository;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;
import java.util.logging.Level;
import java.util.logging.Logger;

@Repository
class QuizFileLoader implements QuizRepository {

    private static final Logger log = Logger.getLogger(QuizFileLoader.class.getName());

    private static final String FOLDER_PATH = "/tmp/files/";

    private final QuizParser quizParser;

    QuizFileLoader() {
        this.quizParser = new QuizParser();
    }

    @Override
    public Quiz findById(String quizId) {
        String content = recoverFile(quizId);
        List<Question> questions = quizParser.parse(content);
        return new Quiz(questions);
    }

    private String recoverFile(String quizId) {
        try {
            return String.join("\n", Files.readAllLines(Paths.get(FOLDER_PATH, quizId.concat(".yaml"))));
        } catch (Exception e) {
            log.log(Level.SEVERE, e.getMessage());
            return "";
        }
    }


}
