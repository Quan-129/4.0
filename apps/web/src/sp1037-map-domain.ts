import {createMapQuizDomain} from './garden-map-quiz-domain.ts';
import {thoughtTopics,thoughtQuestions,thoughtKnowledgeNodes,thoughtQuestionNodes} from './sp1037-map-data.ts';
export const thoughtMapQuizDomain=createMapQuizDomain(thoughtQuestions,thoughtTopics,thoughtKnowledgeNodes,thoughtQuestionNodes);
