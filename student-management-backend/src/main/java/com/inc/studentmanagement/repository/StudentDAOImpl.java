package com.inc.studentmanagement.repository;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.GroupOperation;
import org.springframework.data.mongodb.core.aggregation.LookupOperation;
import org.springframework.data.mongodb.core.aggregation.MatchOperation;
import org.springframework.data.mongodb.core.aggregation.ProjectionOperation;
import org.springframework.data.mongodb.core.aggregation.SortOperation;
import org.springframework.data.mongodb.core.aggregation.UnwindOperation;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import com.inc.studentmanagement.dto.CourseAvgDTO;
import com.inc.studentmanagement.dto.CourseCountDTO;
import com.inc.studentmanagement.dto.CourseRankDTO;
import com.inc.studentmanagement.dto.StudentWithCourse;
import com.inc.studentmanagement.dto.TopStudentDTO;
import com.inc.studentmanagement.dto.YearCountDTO;
import com.inc.studentmanagement.model.Student;

// ─────────────────────────────────────────────────────────────
// StudentDAOImpl.java
// Purpose  : DAO implementation — all database operations written
//            manually using MongoTemplate.
//            Implements StudentDAO interface.
//            No business logic here — only DB queries.
//            Follows the same Interface + Impl pattern as Service layer.
//
// Soft Delete : notDeleted() is a reusable Criteria helper that excludes
//              deleted=true from every normal query and aggregation pipeline.
//              softDeleteById uses MongoTemplate.updateFirst() with an Update
//              object — never loads the full document, just patches two fields.
//              restoreById uses Update.unset("deletedAt") to cleanly remove
//              the field rather than setting it to null.
//
// Change   : save() log updated — removed student.getCourse() reference
//            since `course` (String) field was removed from Student model.
//            Now logs courseId instead.
// Added    : 3 chart aggregation methods using MongoTemplate pipelines:
//            countByCourse()         → $group by courseId,       $sum 1
//            countByEnrollmentYear() → $group by enrollmentYear, $sum 1
//            avgPercentageByCourse() → $group by courseId,       $avg percentage
// Added    : 3 report aggregation methods:
//            getTopPerformers()  → $sort DESC + $limit
//            getWeakPerformers() → $sort ASC  + $limit
//            getCourseRankings() → $group with $avg/$max/$min + $sort
// Added    : softDeleteById, restoreById, findAllDeleted
//            notDeleted() helper — centralises the exclusion criteria
// ─────────────────────────────────────────────────────────────

@Repository
public class StudentDAOImpl implements StudentDAO {

	private static final Logger logger = LoggerFactory.getLogger(StudentDAOImpl.class);

	@Autowired
	private MongoTemplate mongoTemplate;

	// ── notDeleted() — Reusable Soft-Delete Exclusion Criteria ───
	//
	// Returns a Criteria that matches documents where:
	// deleted = false (explicitly set — normal state after first save)
	// OR
	// deleted does not exist (documents created before soft-delete was added)
	//
	// Why orOperator instead of just Criteria.where("deleted").is(false)?
	// Existing student documents in MongoDB do NOT have the deleted field at all.
	// MongoDB treats a missing field as null — not as false.
	// Criteria.where("deleted").is(false) would return NO results for old docs.
	// The orOperator handles both old documents (no field) and new ones
	// (field=false).
	//
	// Used in every find/count/aggregation method to silently exclude deleted
	// records.
//    private static Criteria notDeleted() {
//        return new Criteria().orOperator(
//            Criteria.where("deleted").is(false),
//            Criteria.where("deleted").exists(false)
//        );
//    }
	private static Criteria notDeleted() {
		return Criteria.where("deleted").ne(true);
	}

	// ── CRUD Operations ──────────────────────────────────────

	@Override
	public List<Student> findAll() {
		logger.info("[StudentDAO] Fetching all active (non-deleted) students.");
//		Query query = new Query(notDeleted());
		// CORRECT — wrap in a fresh Query explicitly
		Query query = new Query();
		query.addCriteria(Criteria.where("deleted").ne(true));
		List<Student> result = mongoTemplate.find(query, Student.class);
		logger.info("[StudentDAO] Active students fetched: {}", result.size());
		return result;
	}

	@Override
	public Student findById(String id) {
		// No deleted filter here — allows service layer to fetch deleted
		// students by ID for restore operations.
		logger.debug("[StudentDAO] Fetching student by ID: {}", id);
		Query query = new Query(Criteria.where("_id").is(id));
		Student student = mongoTemplate.findOne(query, Student.class);
		if (student == null)
			logger.warn("[StudentDAO] No student found — ID: {}", id);
		else
			logger.info("[StudentDAO] Student found — ID: {}, Name: {}", id, student.getName());
		return student;
	}

	@Override
	public Student save(Student student) {
		logger.info("[StudentDAO] Saving student — Name: {}, CourseId: {}", student.getName(), student.getCourseId());
		Student saved = mongoTemplate.save(student);
		logger.info("[StudentDAO] Student saved — ID: {}", saved.getId());
		return saved;
	}

	@Override
	public void deleteById(String id) {
		// Hard delete — physically removes the document from MongoDB.
		// This is kept for internal/admin operations only.
		// All user-facing deletes go through softDeleteById instead.
		logger.info("[StudentDAO] Hard deleting student — ID: {}", id);
		Query query = new Query(Criteria.where("_id").is(id));
		mongoTemplate.remove(query, Student.class);
		logger.info("[StudentDAO] Student hard deleted — ID: {}", id);
	}

	// ── Soft Delete Operations ────────────────────────────────

	// softDeleteById — patches two fields on the document using $set.
	// Does NOT load the full Student object — uses updateFirst() directly.
	// This is intentionally lighter than save() — we only need to flip
	// the deleted flag and record the timestamp, not reload the whole doc.
	@Override
	public void softDeleteById(String id, String deletedAt) {
		logger.info("[StudentDAO] Soft deleting student — ID: {}", id);
		Query query = new Query(Criteria.where("_id").is(id));
		Update update = new Update().set("deleted", true).set("deletedAt", deletedAt);
		mongoTemplate.updateFirst(query, update, Student.class);
		logger.info("[StudentDAO] Student soft deleted — ID: {}", id);
	}

	// restoreById — clears the soft-delete fields using $set + $unset.
	// set("deleted", false) ensures the field exists with correct value.
	// unset("deletedAt") removes the field entirely rather than setting
	// it to null — keeps the document clean for restored records.
	@Override
	public void restoreById(String id) {
		logger.info("[StudentDAO] Restoring student — ID: {}", id);
		Query query = new Query(Criteria.where("_id").is(id));
		Update update = new Update().set("deleted", false).unset("deletedAt");
		mongoTemplate.updateFirst(query, update, Student.class);
		logger.info("[StudentDAO] Student restored — ID: {}", id);
	}

	// findAllDeleted — returns ONLY deleted=true records.
	// Used exclusively by the "Deleted Archive" tab in the frontend.
	@Override
	public List<Student> findAllDeleted() {
		logger.info("[StudentDAO] Fetching all soft-deleted students.");
		Query query = new Query(Criteria.where("deleted").is(true));
		List<Student> result = mongoTemplate.find(query, Student.class);
		logger.info("[StudentDAO] Deleted students found: {}", result.size());
		return result;
	}

	// ── Duplicate Check Operations ────────────────────────────
	//
	// Both checks combine the field match with notDeleted() via andOperator.
	// This means: a deleted student's email/aadhar is treated as available.
	// If student A is soft-deleted and student B registers with A's email,
	// it is allowed — the soft-deleted record is treated as gone for uniqueness.

	@Override
	public boolean existsByEmail(String email) {
		logger.debug("[StudentDAO] Checking if email exists (active students only): {}", email);
//		Query query = new Query(new Criteria().andOperator(Criteria.where("email").is(email), notDeleted()));
		Query query = new Query();
		query.addCriteria(Criteria.where("email").is(email));
		query.addCriteria(Criteria.where("deleted").ne(true));
		boolean exists = mongoTemplate.exists(query, Student.class);
		logger.info("[StudentDAO] Email '{}' exists in active students: {}", email, exists);
		return exists;
	}

	@Override
	public boolean existsByAadharNumber(String aadharNumber) {
		logger.debug("[StudentDAO] Checking if Aadhar exists (active students only): {}", aadharNumber);
//		Query query = new Query(
//				new Criteria().andOperator(Criteria.where("aadharNumber").is(aadharNumber), notDeleted()));
		Query query = new Query();
		query.addCriteria(Criteria.where("aadharNumber").is(aadharNumber));
		query.addCriteria(Criteria.where("deleted").ne(true));
		boolean exists = mongoTemplate.exists(query, Student.class);
		logger.info("[StudentDAO] Aadhar '{}' exists in active students: {}", aadharNumber, exists);
		return exists;
	}

	// ── Flexible Map-Based Save Operations ───────────────────

	@Override
	public void saveAsDocument(Map<String, Object> data) {
		logger.info("[StudentDAO] Saving dynamic document. Keys: {}", data.keySet());
		mongoTemplate.save(data, "students");
		logger.info("[StudentDAO] Dynamic document saved.");
	}

	@Override
	public void saveAllDocuments(List<Map<String, Object>> dataList) {
		logger.info("[StudentDAO] Saving {} dynamic documents.", dataList.size());
		for (Map<String, Object> data : dataList)
			mongoTemplate.save(data, "students");
		logger.info("[StudentDAO] All {} documents saved.", dataList.size());
	}

	// ── Custom Query Operations ───────────────────────────────
	//
	// All three use andOperator to combine the field filter with notDeleted().
	// andOperator maps to MongoDB's $and — both conditions must be true.
	// This is cleaner than chaining addCriteria() calls and makes the
	// intent explicit: filter by field AND exclude deleted.

	@Override
	public List<Student> findByCourse(String courseId) {
		logger.debug("[StudentDAO] Fetching active students by courseId: {}", courseId);
//		Query query = new Query(new Criteria().andOperator(Criteria.where("courseId").is(courseId), notDeleted()));
		Query query = new Query();
		query.addCriteria(Criteria.where("courseId").is(courseId));
		query.addCriteria(Criteria.where("deleted").ne(true));
		List<Student> result = mongoTemplate.find(query, Student.class);
		logger.info("[StudentDAO] Active students for courseId '{}': {}", courseId, result.size());
		return result;
	}

	@Override
	public List<Student> findByEnrollmentYear(int year) {
		logger.debug("[StudentDAO] Fetching active students by year: {}", year);
//		Query query = new Query(new Criteria().andOperator(Criteria.where("enrollmentYear").is(year), notDeleted()));
		Query query = new Query();
		query.addCriteria(Criteria.where("enrollmentYear").is(year));
		query.addCriteria(Criteria.where("deleted").ne(true));
		List<Student> result = mongoTemplate.find(query, Student.class);
		logger.info("[StudentDAO] Active students for year '{}': {}", year, result.size());
		return result;
	}

	@Override
	public List<Student> findByPercentageGreaterThan(double percentage) {
		logger.debug("[StudentDAO] Fetching active students with percentage > {}", percentage);
//		Query query = new Query(new Criteria().andOperator(Criteria.where("percentage").gt(percentage), notDeleted()));
		Query query = new Query();
		query.addCriteria(Criteria.where("percentage").gt(percentage));
		query.addCriteria(Criteria.where("deleted").ne(true));
		List<Student> result = mongoTemplate.find(query, Student.class);
		logger.info("[StudentDAO] Active students above {}%: {}", percentage, result.size());
		return result;
	}

	// ── Pagination + Sorting ──────────────────────────────────

	@Override
	public List<Student> findWithPagination(int page, int size, String sortBy, String order) {
		logger.debug("[StudentDAO] Pagination — page: {}, size: {}, sortBy: {}, order: {}", page, size, sortBy, order);
//		Query query = new Query(notDeleted());
//		query.with(order.equalsIgnoreCase("desc") ? Sort.by(Sort.Direction.DESC, sortBy)
//				: Sort.by(Sort.Direction.ASC, sortBy));
//		query.skip((long) page * size);
//		query.limit(size);
		Query query = new Query();
		query.addCriteria(Criteria.where("deleted").ne(true));
		query.with(order.equalsIgnoreCase("desc") ? Sort.by(Sort.Direction.DESC, sortBy)
				: Sort.by(Sort.Direction.ASC, sortBy));
		query.skip((long) page * size);
		query.limit(size);
		List<Student> result = mongoTemplate.find(query, Student.class);
		logger.info("[StudentDAO] Pagination result — {} students returned.", result.size());
		return result;
	}

	@Override
	public long countAll() {
		// Counts only active students — used for pagination total calculation.
//		logger.debug("[StudentDAO] Counting active students.");
//		long count = mongoTemplate.count(new Query(notDeleted()), Student.class);
		Query query = new Query();
		query.addCriteria(Criteria.where("deleted").ne(true));
		long count = mongoTemplate.count(query, Student.class);
		logger.info("[StudentDAO] Active student count: {}", count);
		return count;
	}

	// ── Aggregation — $lookup ─────────────────────────────────
	//
	// Pipeline:
	// Stage 1 — $match : exclude deleted=true records before the join.
	// Doing this first reduces the documents processed
	// by $lookup — more efficient than filtering after.
	// Stage 2 — $lookup : joins "students" with "courses" on courseId = _id.
	// Result is an array field "courseDetails" per student.
	// Stage 3 — $unwind : flattens the "courseDetails" array into a single object.
	// preserveNullAndEmptyArrays=true keeps students
	// that have no matching course (courseDetails = null).
	@Override
	public List<StudentWithCourse> getStudentsWithCourse() {
		logger.info("[StudentDAO] Running $lookup aggregation — students + courses.");

		MatchOperation matchActive = Aggregation.match(Criteria.where("deleted").ne(true));
		LookupOperation lookup = LookupOperation.newLookup().from("courses").localField("courseId").foreignField("_id")
				.as("courseDetails");
		UnwindOperation unwind = Aggregation.unwind("courseDetails", true);

		Aggregation aggregation = Aggregation.newAggregation(matchActive, lookup, unwind);
		List<StudentWithCourse> list = mongoTemplate.aggregate(aggregation, "students", StudentWithCourse.class)
				.getMappedResults();

		logger.info("[StudentDAO] $lookup complete — {} records returned.", list.size());
		return list;
	}

	// ── Chart Aggregations ────────────────────────────────────
	//
	// All three pipelines begin with $match (notDeleted()) as the first stage.
	// This ensures chart data only reflects active students.
	// Deleted students are silently excluded before grouping.

	// Chart 1 — Count students per course
	//
	// MongoDB pipeline equivalent:
	// { $match: { deleted: { $ne: true } } }
	// { $group: { _id: "$courseId", count: { $sum: 1 } } }
	// { $project: { _id: 0, courseId: "$_id", count: 1 } }
	// { $sort: { count: -1 } }
	//
	// Returns: List<CourseCountDTO> — [ { courseId: "...", count: 4 }, ... ]
	@Override
	public List<CourseCountDTO> countByCourse() {
		logger.info("[StudentDAO] Chart aggregation — student count by course.");

		MatchOperation matchActive = Aggregation.match(Criteria.where("deleted").ne(true));
		GroupOperation group = Aggregation.group("courseId").count().as("count");
		ProjectionOperation project = Aggregation.project().andExpression("_id").as("courseId").andInclude("count")
				.andExclude("_id");
		SortOperation sort = Aggregation.sort(Sort.by(Sort.Direction.DESC, "count"));

		Aggregation agg = Aggregation.newAggregation(matchActive, group, project, sort);
		List<CourseCountDTO> list = mongoTemplate.aggregate(agg, "students", CourseCountDTO.class).getMappedResults();

		logger.info("[StudentDAO] Count by course — {} courses returned.", list.size());
		return list;
	}

	// Chart 2 — Count students per enrollment year
	//
	// MongoDB pipeline equivalent:
	// { $match: { deleted: { $ne: true } } }
	// { $group: { _id: "$enrollmentYear", count: { $sum: 1 } } }
	// { $project: { _id: 0, year: "$_id", count: 1 } }
	// { $sort: { year: 1 } }
	//
	// Returns: List<YearCountDTO> — [ { year: 2022, count: 3 }, ... ]
	@Override
	public List<YearCountDTO> countByEnrollmentYear() {
		logger.info("[StudentDAO] Chart aggregation — student count by enrollment year.");

		MatchOperation matchActive = Aggregation.match(Criteria.where("deleted").ne(true));
		GroupOperation group = Aggregation.group("enrollmentYear").count().as("count");
		ProjectionOperation project = Aggregation.project().andExpression("_id").as("year").andInclude("count")
				.andExclude("_id");
		SortOperation sort = Aggregation.sort(Sort.by(Sort.Direction.ASC, "year"));

		Aggregation agg = Aggregation.newAggregation(matchActive, group, project, sort);
		List<YearCountDTO> list = mongoTemplate.aggregate(agg, "students", YearCountDTO.class).getMappedResults();

		logger.info("[StudentDAO] Count by year — {} years returned.", list.size());
		return list;
	}

	// Chart 3 — Average percentage per course
	//
	// MongoDB pipeline equivalent:
	// { $match: { deleted: { $ne: true } } }
	// { $group: { _id: "$courseId", avgPercentage: { $avg: "$percentage" } } }
	// { $project: { _id: 0, courseId: "$_id", avgPercentage: 1 } }
	// { $sort: { avgPercentage: -1 } }
	//
	// Returns: List<CourseAvgDTO> — [ { courseId: "...", avgPercentage: 82.5 }, ...
	// ]
	// Note: $round requires MongoDB 4.2+. Rounding is done in Java instead
	// for cross-version compatibility.
	@Override
	public List<CourseAvgDTO> avgPercentageByCourse() {
		logger.info("[StudentDAO] Chart aggregation — average percentage by course.");

		MatchOperation matchActive = Aggregation.match(Criteria.where("deleted").ne(true));
		GroupOperation group = Aggregation.group("courseId").avg("percentage").as("avgPercentage");
		ProjectionOperation project = Aggregation.project().andExpression("_id").as("courseId")
				.andInclude("avgPercentage").andExclude("_id");
		SortOperation sort = Aggregation.sort(Sort.by(Sort.Direction.DESC, "avgPercentage"));

		Aggregation agg = Aggregation.newAggregation(matchActive, group, project, sort);
		List<CourseAvgDTO> list = mongoTemplate.aggregate(agg, "students", CourseAvgDTO.class).getMappedResults();

		// Round to 1 decimal in Java — avoids MongoDB version dependency on $round
		list.forEach(dto -> dto.setAvgPercentage(Math.round(dto.getAvgPercentage() * 10.0) / 10.0));

		logger.info("[StudentDAO] Avg percentage by course — {} courses returned.", list.size());
		return list;
	}

	// ── Report Aggregations ───────────────────────────────────
	//
	// All three start with $match(notDeleted()) to exclude deleted students
	// before sorting or grouping — ensures reports reflect active data only.

	// Report 1 — Top N performers
	//
	// MongoDB pipeline equivalent:
	// { $match: { deleted: { $ne: true } } }
	// { $sort: { percentage: -1 } }
	// { $limit: N }
	//
	// Returns: List<TopStudentDTO> sorted highest % first.
	// Rank (1-based) and courseName are set in the Service layer,
	// not here — DAO only handles DB operations, not business mapping.
	@Override
	public List<TopStudentDTO> getTopPerformers(int limit) {
		logger.info("[StudentDAO] Report aggregation — top {} performers.", limit);

		MatchOperation matchActive = Aggregation.match(Criteria.where("deleted").ne(true));
		SortOperation sort = Aggregation.sort(Sort.by(Sort.Direction.DESC, "percentage"));
		Aggregation agg = Aggregation.newAggregation(matchActive, sort, Aggregation.limit(limit));

		List<TopStudentDTO> list = mongoTemplate.aggregate(agg, "students", TopStudentDTO.class).getMappedResults();

		logger.info("[StudentDAO] Top performers — {} records.", list.size());
		return list;
	}

	// Report 2 — Bottom N performers (students needing attention)
	//
	// MongoDB pipeline equivalent:
	// { $match: { deleted: { $ne: true } } }
	// { $sort: { percentage: 1 } } ← ascending = lowest first
	// { $limit: N }
	//
	// Returns: List<TopStudentDTO> sorted lowest % first.
	@Override
	public List<TopStudentDTO> getWeakPerformers(int limit) {
		logger.info("[StudentDAO] Report aggregation — bottom {} performers.", limit);

		MatchOperation matchActive = Aggregation.match(Criteria.where("deleted").ne(true));
		SortOperation sort = Aggregation.sort(Sort.by(Sort.Direction.ASC, "percentage"));
		Aggregation agg = Aggregation.newAggregation(matchActive, sort, Aggregation.limit(limit));

		List<TopStudentDTO> list = mongoTemplate.aggregate(agg, "students", TopStudentDTO.class).getMappedResults();

		logger.info("[StudentDAO] Weak performers — {} records.", list.size());
		return list;
	}

	// Report 3 — Course-wise rankings
	//
	// MongoDB pipeline equivalent:
	// { $match: { deleted: { $ne: true } } }
	// { $group: { _id: "$courseId",
	// studentCount: { $sum: 1 },
	// avgPercentage: { $avg: "$percentage" },
	// highestPercentage: { $max: "$percentage" },
	// lowestPercentage: { $min: "$percentage" } } }
	// { $project: { _id: 0, courseId: "$_id", studentCount,
	// avgPercentage, highestPercentage, lowestPercentage } }
	// { $sort: { avgPercentage: -1 } }
	//
	// Returns: List<CourseRankDTO> sorted by average % descending.
	// Rank and courseName are resolved in the Service layer.
	@Override
	public List<CourseRankDTO> getCourseRankings() {
		logger.info("[StudentDAO] Report aggregation — course rankings.");

		MatchOperation matchActive = Aggregation.match(Criteria.where("deleted").ne(true));
		GroupOperation group = Aggregation.group("courseId").count().as("studentCount").avg("percentage")
				.as("avgPercentage").max("percentage").as("highestPercentage").min("percentage").as("lowestPercentage");
		ProjectionOperation project = Aggregation.project().andExpression("_id").as("courseId")
				.andInclude("studentCount", "avgPercentage", "highestPercentage", "lowestPercentage").andExclude("_id");
		SortOperation sort = Aggregation.sort(Sort.by(Sort.Direction.DESC, "avgPercentage"));

		Aggregation agg = Aggregation.newAggregation(matchActive, group, project, sort);
		List<CourseRankDTO> list = mongoTemplate.aggregate(agg, "students", CourseRankDTO.class).getMappedResults();

		// Round avgPercentage to 1 decimal — same pattern as avgPercentageByCourse
		list.forEach(dto -> dto.setAvgPercentage(Math.round(dto.getAvgPercentage() * 10.0) / 10.0));

		logger.info("[StudentDAO] Course rankings — {} courses.", list.size());
		return list;
	}

//	For all aggregation methods — replace 
	// Aggregation.match(notDeleted()) with:
//		MatchOperation matchActive = Aggregation.match(Criteria.where("deleted").ne(true));

	@Override
	public List<Student> findByCourseId(String courseId) {
		logger.debug("[StudentDAO] Fetching students by courseId: {}", courseId);
		Query query = new Query();
		query.addCriteria(notDeleted().and("courseId").is(courseId));
		return mongoTemplate.find(query, Student.class);
	}
}