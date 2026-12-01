package com.fmcejudo.learningcard.quiz.infrastructure.file;

import com.fmcejudo.learningcard.quiz.domain.model.*;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.dataformat.yaml.YAMLFactory;

import java.util.List;

final class QuizParser {

    private final ObjectMapper yamlParser;

    QuizParser() {
        yamlParser = new ObjectMapper(new YAMLFactory());
    }

    List<Question> parse(String content) {
        Questions questions = yamlParser.readValue(content, Questions.class);
        return questions.questions().stream().map(QuizParser::transformQuestion).toList();
    }

    private static Question transformQuestion(QuestionDTO q) {
        List<OptionChoice> options = q.interaction().options().stream().map(QuizParser::createOptionChoice).toList();
        return new Question(
                new QuestionId(q.id()),
                new Prompt(q.prompt()),
                new Interaction(QuestionType.findType(q.interaction().type()), options)
        );
    }

    private static OptionChoice createOptionChoice(OptionDTO o) {
        return new OptionChoice(
                new OptionId(o.id()),
                OptionType.findByName(o.type()),
                new Text(o.text()),
                Correct.select(o.correct())
        );
    }

    record Questions(List<QuestionDTO> questions) {
    }


    record QuestionDTO(String id, String prompt, InteractionDTO interaction) {

    }

    record InteractionDTO(String type, List<OptionDTO> options) {

    }

    record OptionDTO(String id, String type, String text, boolean correct) {

    }

}
