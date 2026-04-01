package com.inc.studentmanagement.repository;

import java.util.List;

import com.inc.studentmanagement.model.EmailTemplate;

public interface EmailTemplateDAO {
    List<EmailTemplate>  findAll();
    EmailTemplate        findByTemplateKey(String templateKey);
    EmailTemplate        save(EmailTemplate template);
    void                 deleteById(String id);
    boolean              existsByTemplateKey(String templateKey);
    boolean              existsByTemplateKeyAndIdNot(String templateKey, String id);
}