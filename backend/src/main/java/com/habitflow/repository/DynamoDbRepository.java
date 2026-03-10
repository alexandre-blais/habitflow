package com.habitflow.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbEnhancedClient;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbTable;
import software.amazon.awssdk.enhanced.dynamodb.Key;
import software.amazon.awssdk.enhanced.dynamodb.TableSchema;
import software.amazon.awssdk.enhanced.dynamodb.model.QueryConditional;
import software.amazon.awssdk.enhanced.dynamodb.model.QueryEnhancedRequest;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Single generic repository for all DynamoDB operations.
 * Same pattern as ChronoCrew — one repository, all entities.
 */
@Repository
@RequiredArgsConstructor
public class DynamoDbRepository {

    private final DynamoDbEnhancedClient dynamoDbClient;
    private static final String TABLE_NAME = "habitflow";

    public <T> void putItem(T item, Class<T> clazz) {
        getTable(clazz).putItem(item);
    }

    public <T> Optional<T> getItem(String pk, String sk, Class<T> clazz) {
        Key key = Key.builder()
                .partitionValue(pk)
                .sortValue(sk)
                .build();
        return Optional.ofNullable(getTable(clazz).getItem(key));
    }

    public <T> List<T> queryByPkAndSkPrefix(String pk, String skPrefix, Class<T> clazz) {
        QueryEnhancedRequest request = QueryEnhancedRequest.builder()
                .queryConditional(QueryConditional.sortBeginsWith(
                        Key.builder()
                                .partitionValue(pk)
                                .sortValue(skPrefix)
                                .build()))
                .build();

        return getTable(clazz).query(request)
                .items()
                .stream()
                .collect(Collectors.toList());
    }

    public <T> List<T> queryByPkAndSkBetween(String pk, String skStart, String skEnd, Class<T> clazz) {
        QueryEnhancedRequest request = QueryEnhancedRequest.builder()
                .queryConditional(QueryConditional.sortBetween(
                        Key.builder().partitionValue(pk).sortValue(skStart).build(),
                        Key.builder().partitionValue(pk).sortValue(skEnd).build()))
                .build();

        return getTable(clazz).query(request)
                .items()
                .stream()
                .collect(Collectors.toList());
    }

    public <T> void deleteItem(String pk, String sk, Class<T> clazz) {
        Key key = Key.builder()
                .partitionValue(pk)
                .sortValue(sk)
                .build();
        getTable(clazz).deleteItem(key);
    }

    private <T> DynamoDbTable<T> getTable(Class<T> clazz) {
        return this.dynamoDbClient.table(TABLE_NAME, TableSchema.fromBean(clazz));
    }
}
