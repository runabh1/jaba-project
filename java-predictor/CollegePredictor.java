import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * First Gen Navigator — Java College Predictor
 * Uses open-source JoSAA cutoff data (predictor-data/data/2020-6.csv)
 * to predict SAFE, REALISTIC, and DREAM engineering colleges.
 */
public class CollegePredictor {

    static class CollegeMatch {
        String id;
        String name;
        String type;
        String quota;
        String branch;
        String seatType;
        int openingRank;
        int closingRank;
        int estimatedRank;
        String tier;
        double marginPercent;
        int annualTuition;
        int annualHostel;
    }

    public static void main(String[] args) {
        double percentile = args.length > 0 ? parseDoubleSafe(args[0], 85.0) : 85.0;
        String category = args.length > 1 ? args[1].trim().toUpperCase(Locale.ROOT) : "GEN";
        String branch = args.length > 2 ? args[2].trim().toUpperCase(Locale.ROOT) : "CSE";
        String state = args.length > 3 ? args[3].trim() : "Delhi";
        double annualBudget = args.length > 4 ? parseDoubleSafe(args[4], 200000.0) : 200000.0;
        String entranceExam = args.length > 5 ? args[5].trim().toUpperCase(Locale.ROOT) : "JEE_MAIN";
        double examScore = args.length > 6 ? parseDoubleSafe(args[6], 0.0) : 0.0;

        String seatType = mapCategoryToSeatType(category);
        if ("NEET_UG".equals(entranceExam)) {
            outputNeetPredictions(examScore > 0 ? (int) examScore : 25000, seatType, state, annualBudget);
            return;
        }
        if ("CUET_UG".equals(entranceExam)) {
            outputCuetPredictions(examScore > 0 ? examScore : 650.0, seatType, state, annualBudget);
            return;
        }

        int estimatedCrlRank = "JEE_ADVANCED".equals(entranceExam) && examScore > 0
                ? Math.max(1, (int) Math.round(examScore))
                : Math.max(1, (int) Math.round(((100.0 - percentile) / 100.0) * 1400000.0));
        int effectiveRank = "JEE_ADVANCED".equals(entranceExam)
                ? estimatedCrlRank
                : scaleRankForCategory(estimatedCrlRank, seatType);

        Path csvPath = Paths.get("predictor-data", "data", "2020-6.csv");
        List<CollegeMatch> matches = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        try (BufferedReader br = new BufferedReader(new FileReader(csvPath.toFile()))) {
            String header = br.readLine();
            if (header == null) {
                System.out.println("{\"error\":\"Empty CSV\",\"tiers\":{\"DREAM\":[],\"REALISTIC\":[],\"SAFE\":[]}}");
                return;
            }

            String line;
            int idx = 1;
            while ((line = br.readLine()) != null) {
                List<String> cols = parseCsvLine(line);
                if (cols.size() < 7) continue;

                String institute = cols.get(0).trim();
                String program = cols.get(1).trim();
                String quota = cols.get(2).trim();
                String rowSeatType = cols.get(3).trim();
                String gender = cols.get(4).trim();
                int openingRank = parseRank(cols.get(5).trim());
                int closingRank = parseRank(cols.get(6).trim());

                if (closingRank <= 0) continue;
                if (!gender.equalsIgnoreCase("Gender-Neutral")) continue;
                if (!rowSeatType.equalsIgnoreCase(seatType)) continue;

                boolean isIit = institute.startsWith("Indian Institute of Technology");
                if ("JEE_ADVANCED".equals(entranceExam)) {
                    if (!isIit) continue;
                } else {
                    if (isIit && percentile < 95.0) continue;
                }

                if (!matchesBranch(program, branch)) continue;

                String dedupeKey = institute + "|" + program + "|" + quota;
                if (seen.contains(dedupeKey)) continue;
                seen.add(dedupeKey);

                String tier = classifyTier(effectiveRank, openingRank, closingRank);
                if (tier == null) continue;

                CollegeMatch m = new CollegeMatch();
                m.id = "JOSAA-" + (idx++);
                m.name = institute;
                m.type = inferInstituteType(institute);
                m.quota = quota;
                m.branch = program;
                m.seatType = rowSeatType;
                m.openingRank = openingRank;
                m.closingRank = closingRank;
                m.estimatedRank = effectiveRank;
                m.tier = tier;
                m.marginPercent = closingRank > 0
                        ? Math.round(((double) (closingRank - effectiveRank) / closingRank) * 1000.0) / 10.0
                        : 0.0;
                m.annualTuition = inferTuition(m.type);
                m.annualHostel = 65000;
                matches.add(m);
            }
        } catch (IOException e) {
            System.out.println("{\"error\":\"" + escapeJson(e.getMessage()) + "\",\"tiers\":{\"DREAM\":[],\"REALISTIC\":[],\"SAFE\":[]}}");
            return;
        }

        matches.sort(Comparator.comparingInt(a -> Math.abs(a.closingRank - effectiveRank)));

        List<CollegeMatch> safe = new ArrayList<>();
        List<CollegeMatch> realistic = new ArrayList<>();
        List<CollegeMatch> dream = new ArrayList<>();

        for (CollegeMatch m : matches) {
            if ("SAFE".equals(m.tier) && safe.size() < 20) safe.add(m);
            else if ("REALISTIC".equals(m.tier) && realistic.size() < 20) realistic.add(m);
            else if ("DREAM".equals(m.tier) && dream.size() < 20) dream.add(m);
        }

        if ("JEE_MAIN".equals(entranceExam) || "OTHER".equals(entranceExam)) {
            appendPrivateEngineeringColleges(estimatedCrlRank, branch, seatType, safe, realistic, dream);
        }

        StringBuilder sb = new StringBuilder();
        sb.append("{");
        sb.append("\"engine\":\"Java JoSAA Predictor (seshaljain/josaa-scrape)\",");
        sb.append("\"estimatedCrlRank\":").append(estimatedCrlRank).append(",");
        sb.append("\"effectiveCategoryRank\":").append(effectiveRank).append(",");
        sb.append("\"seatType\":\"").append(escapeJson(seatType)).append("\",");
        sb.append("\"state\":\"").append(escapeJson(state)).append("\",");
        sb.append("\"annualBudget\":").append((long) annualBudget).append(",");
        sb.append("\"tiers\":{");
        sb.append("\"DREAM\":").append(toJsonArray(dream)).append(",");
        sb.append("\"REALISTIC\":").append(toJsonArray(realistic)).append(",");
        sb.append("\"SAFE\":").append(toJsonArray(safe));
        sb.append("}}");
        System.out.println(sb.toString());
    }

    private static String mapCategoryToSeatType(String category) {
        if ("OBC".equals(category) || "OBC-NCL".equals(category)) return "OBC-NCL";
        if ("EWS".equals(category)) return "EWS";
        if ("SC".equals(category)) return "SC";
        if ("ST".equals(category)) return "ST";
        return "OPEN";
    }

    private static int scaleRankForCategory(int crlRank, String seatType) {
        switch (seatType) {
            case "OBC-NCL": return Math.max(1, (int) Math.round(crlRank * 0.30));
            case "EWS": return Math.max(1, (int) Math.round(crlRank * 0.15));
            case "SC": return Math.max(1, (int) Math.round(crlRank * 0.12));
            case "ST": return Math.max(1, (int) Math.round(crlRank * 0.05));
            default: return crlRank;
        }
    }

    private static String classifyTier(int rank, int openingRank, int closingRank) {
        if (rank <= closingRank * 0.80) return "SAFE";
        if (rank <= closingRank * 1.15) return "REALISTIC";
        if (rank <= closingRank * 1.80) return "DREAM";
        return null;
    }

    private static boolean matchesBranch(String program, String branch) {
        String p = program.toLowerCase(Locale.ROOT);
        switch (branch) {
            case "CSE":
                return p.contains("computer science") || p.contains("computing");
            case "IT":
                return p.contains("information technology") || p.contains("computer science");
            case "ECE":
                return p.contains("electronics and communication") || p.contains("electronics");
            case "EE":
                return p.contains("electrical");
            case "ME":
                return p.contains("mechanical");
            case "CE":
                return p.contains("civil");
            case "AI & DS":
                return p.contains("artificial intelligence") || p.contains("data science") || p.contains("computer science");
            default:
                return p.contains(branch.toLowerCase(Locale.ROOT));
        }
    }

    private static String inferInstituteType(String name) {
        if (name.startsWith("National Institute of Technology")) return "NIT (Central Govt)";
        if (name.startsWith("Indian Institute of Information Technology")) return "IIIT (PPP / Central)";
        if (name.startsWith("Indian Institute of Technology")) return "IIT (Central Govt)";
        return "GFTI / Govt Funded";
    }

    private static int inferTuition(String type) {
        if (type.startsWith("NIT")) return 125000;
        if (type.startsWith("IIIT")) return 180000;
        if (type.startsWith("IIT")) return 200000;
        return 95000;
    }

    private static int parseRank(String s) {
        if (s == null || s.isEmpty() || s.endsWith("P")) return -1;
        try {
            return Integer.parseInt(s.replaceAll("[^0-9]", ""));
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    private static double parseDoubleSafe(String s, double fallback) {
        try {
            return Double.parseDouble(s);
        } catch (Exception e) {
            return fallback;
        }
    }

    private static List<String> parseCsvLine(String line) {
        List<String> result = new ArrayList<>();
        StringBuilder cur = new StringBuilder();
        boolean inQuotes = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                inQuotes = !inQuotes;
            } else if (c == ',' && !inQuotes) {
                result.add(cur.toString());
                cur.setLength(0);
            } else {
                cur.append(c);
            }
        }
        result.add(cur.toString());
        return result;
    }

    private static void appendPrivateEngineeringColleges(
            int crlRank, String branch, String seatType,
            List<CollegeMatch> safe, List<CollegeMatch> realistic, List<CollegeMatch> dream) {
        Object[][] privates = {
            {"BITS Pilani (Pilani Campus)", "Private (Deemed / BITSAT)", "AI", 12000, 540000},
            {"BITS Pilani (Goa Campus)", "Private (Deemed / BITSAT)", "AI", 18000, 540000},
            {"BITS Pilani (Hyderabad Campus)", "Private (Deemed / BITSAT)", "AI", 22000, 540000},
            {"DAIICT Gandhinagar", "Private University (JEE Main)", "AI", 20000, 240000},
            {"LNMIIT Jaipur", "Private (Deemed / JEE Main)", "AI", 38000, 410000},
            {"Thapar Institute (TIET), Patiala", "Private (Deemed / JEE Main)", "AI", 65000, 440000},
            {"RV College of Engineering (RVCE), Bengaluru", "Private (COMEDK / KCET)", "AI", 28000, 260000},
            {"BMS College of Engineering (BMSCE), Bengaluru", "Private (COMEDK / KCET)", "AI", 42000, 260000},
            {"MS Ramaiah Institute of Technology (MSRIT), Bengaluru", "Private (COMEDK / KCET)", "AI", 45000, 260000},
            {"PES University, Bengaluru", "Private University (PESSAT / JEE)", "AI", 55000, 450000},
            {"COEP Technological University, Pune", "State Govt / Autonomous", "AI", 22000, 120000},
            {"VJTI Mumbai", "State Govt Aided", "AI", 25000, 85000},
            {"PICT Pune (Pune Institute of Computer Technology)", "Private (MHT-CET / JEE)", "AI", 35000, 110000},
            {"Nirma University, Ahmedabad", "Private University (JEE Main)", "AI", 55000, 225000},
            {"VIT Vellore", "Private (Deemed / VITEEE)", "AI", 90000, 198000},
            {"VIT Chennai", "Private (Deemed / VITEEE)", "AI", 130000, 198000},
            {"Manipal Institute of Technology (MIT), Manipal", "Private (Deemed / MET)", "AI", 85000, 390000},
            {"SRM Institute of Science & Technology, Kattankulathur", "Private (Deemed / SRMJEEE)", "AI", 140000, 350000},
            {"Amrita Vishwa Vidyapeetham, Coimbatore", "Private (Deemed / AEEE & JEE)", "AI", 95000, 300000},
            {"SASTRA Deemed University, Thanjavur", "Private (Deemed / JEE Main)", "AI", 80000, 160000},
            {"Jaypee Institute of Information Technology (JIIT), Noida", "Private (Deemed / JEE Main)", "AI", 110000, 320000},
            {"Maharaja Agrasen Institute of Technology (MAIT), Delhi", "Private (GGSIPU / JEE Main)", "HS", 140000, 145000},
            {"Maharaja Surajmal Institute of Technology (MSIT), Delhi", "Private (GGSIPU / JEE Main)", "HS", 160000, 138000},
            {"Bharati Vidyapeeth's College of Engineering (BVCOE), Delhi", "Private (GGSIPU / JEE Main)", "HS", 210000, 135000},
            {"Bhagwan Parshuram Institute of Technology (BPIT), Delhi", "Private (GGSIPU / JEE Main)", "HS", 260000, 130000},
            {"KIIT University, Bhubaneswar", "Private (Deemed / KIITEE)", "AI", 220000, 350000},
            {"Bennett University, Greater Noida", "Private University (JEE / Direct)", "AI", 450000, 360000},
            {"Amity University, Noida", "Private University (JEE / Direct)", "AI", 480000, 380000},
            {"Galgotias University, Greater Noida", "Private University (JEE / Direct)", "AI", 650000, 180000},
            {"Sharda University, Greater Noida", "Private University (JEE / Direct)", "AI", 700000, 210000},
            {"Chandigarh University (CU), Mohali", "Private University (CUCET / JEE)", "AI", 600000, 220000},
            {"Lovely Professional University (LPU), Phagwara", "Private University (LPUNEST / JEE)", "AI", 750000, 240000},
            {"UPES Dehradun", "Private University (JEE / UPESEAT)", "AI", 550000, 360000},
            {"Sikkim Manipal Institute of Technology (SMIT), Majitar", "Private (Northeast / MET & JEE)", "AI", 320000, 295000},
            {"Assam Don Bosco University, Guwahati", "Private University (Northeast)", "AI", 620000, 130000},
            {"Assam Engineering College (AEC), Guwahati", "State Govt (Northeast / CEE & JEE)", "HS", 140000, 35000},
            {"Jorhat Engineering College (JEC), Assam", "State Govt (Northeast / CEE & JEE)", "HS", 180000, 32000},
            {"NERIST, Nirjuli (Arunachal Pradesh)", "Central Govt (Northeast / NEE & JEE)", "AI", 110000, 45000},
            {"Tezpur University (School of Engineering), Assam", "Central University (Northeast / JEE)", "AI", 95000, 60000},
            {"CIT Kokrajhar, Assam", "Central Govt (Northeast / JEE)", "AI", 160000, 50000},
            {"Shiv Nadar University, Greater Noida", "Private University (SNUSAT / JEE)", "AI", 80000, 450000},
            {"SSN College of Engineering, Chennai", "Private (TNEA / JEE)", "AI", 45000, 120000},
            {"PSG College of Technology, Coimbatore", "Private Aided (TNEA / JEE)", "AI", 35000, 110000},
            {"MIT-WPU, Pune", "Private University (MHT-CET / JEE)", "AI", 150000, 315000},
            {"Symbiosis Institute of Technology (SIT), Pune", "Private (Deemed / SITEEE & JEE)", "AI", 145000, 300000},
            {"KL University, Vijayawada", "Private (Deemed / KLEEE & JEE)", "AI", 400000, 250000},
            {"GITAM University, Visakhapatnam", "Private (Deemed / GAT & JEE)", "AI", 420000, 280000},
            {"Graphic Era University, Dehradun", "Private (Deemed / JEE)", "AI", 480000, 240000},
            {"Chitkara University, Rajpura", "Private University (JEE / Direct)", "AI", 520000, 210000},
            {"REVA University, Bengaluru", "Private University (KCET / COMEDK / JEE)", "AI", 380000, 220000},
            {"Dayananda Sagar College of Engineering, Bengaluru", "Private (COMEDK / KCET)", "AI", 90000, 250000}
        };

        int idx = 1;
        for (Object[] p : privates) {
            int closing = (int) p[3];
            String tier = classifyTier(crlRank, Math.max(1, closing / 2), closing);
            if (tier == null) continue;
            CollegeMatch m = new CollegeMatch();
            m.id = "PRIV-" + (idx++);
            m.name = (String) p[0];
            m.type = (String) p[1];
            m.quota = (String) p[2];
            m.branch = branch + " (B.Tech)";
            m.seatType = seatType;
            m.openingRank = Math.max(1, closing / 2);
            m.closingRank = closing;
            m.estimatedRank = crlRank;
            m.tier = tier;
            m.marginPercent = Math.round(((double) (closing - crlRank) / closing) * 1000.0) / 10.0;
            m.annualTuition = (int) p[4];
            m.annualHostel = 90000;
            if ("SAFE".equals(tier) && safe.size() < 35) safe.add(m);
            else if ("REALISTIC".equals(tier) && realistic.size() < 35) realistic.add(m);
            else if ("DREAM".equals(tier) && dream.size() < 35) dream.add(m);
        }
    }

    private static void outputNeetPredictions(int neetRank, String seatType, String state, double annualBudget) {
        Object[][] colleges = {
            {"AIIMS New Delhi", "Central Govt (AIIMS)", "AI", "MBBS", 55, 1600},
            {"JIPMER Puducherry", "Central Govt (INI)", "AI", "MBBS", 280, 12000},
            {"Maulana Azad Medical College, Delhi", "State Govt (DU)", "AI", "MBBS", 90, 2400},
            {"King George's Medical University, Lucknow", "State Govt", "AI", "MBBS", 1800, 36000},
            {"Grant Medical College, Mumbai", "State Govt", "AI", "MBBS", 2900, 114000},
            {"IMS BHU, Varanasi", "Central Govt", "AI", "MBBS", 950, 30000},
            {"SMS Medical College, Jaipur", "State Govt", "AI", "MBBS", 2200, 62000},
            {"Madras Medical College, Chennai", "State Govt", "AI", "MBBS", 3100, 18000},
            {"Patna Medical College, Patna", "State Govt", "HS", "MBBS", 5500, 32000},
            {"Government Medical College, Nagpur", "State Govt", "AI", "MBBS", 7800, 114000},
            {"Rajendra Institute of Medical Sciences, Ranchi", "State Govt", "HS", "MBBS", 11500, 28000},
            {"ESIC Medical College, Faridabad", "Central Govt (ESIC)", "AI", "MBBS", 6500, 100000},
            {"Kasturba Medical College, Manipal", "Deemed University", "AI", "MBBS", 42000, 1770000},
            {"Hamdard Institute of Medical Sciences, Delhi", "Deemed University", "AI", "MBBS", 48000, 1400000},
            {"JSS Medical College, Mysuru", "Deemed University", "AI", "MBBS", 95000, 1850000},
            {"NEIGRIHMS, Shillong (Meghalaya)", "Central Govt (Northeast)", "AI", "MBBS", 14500, 25000},
            {"RIMS Imphal (Manipur)", "Central Govt (Northeast)", "AI", "MBBS", 16000, 22000},
            {"Gauhati Medical College & Hospital, Guwahati", "State Govt (Northeast)", "HS", "MBBS", 19000, 28000},
            {"Assam Medical College, Dibrugarh", "State Govt (Northeast)", "HS", "MBBS", 24000, 26000},
            {"Agartala Government Medical College, Tripura", "State Govt (Northeast)", "HS", "MBBS", 28000, 30000},
            {"CMC Vellore", "Private Minority (CMC)", "AI", "MBBS", 1500, 52000},
            {"St. John's Medical College, Bengaluru", "Private (KEA / NEET)", "AI", "MBBS", 18000, 720000},
            {"Kasturba Medical College, Mangalore", "Deemed University", "AI", "MBBS", 55000, 1770000},
            {"Dr. D.Y. Patil Medical College, Pune", "Deemed University", "AI", "MBBS", 160000, 2500000},
            {"Sri Ramachandra Medical College, Chennai", "Deemed University", "AI", "MBBS", 140000, 2500000}
        };
        outputStaticExamJson("Java NEET UG Predictor (MCC / AIQ)", neetRank, seatType, state, annualBudget, colleges);
    }

    private static void outputCuetPredictions(double cuetScore, String seatType, String state, double annualBudget) {
        // Convert CUET score (out of 800) to an equivalent rank-like scale for tiering
        int pseudoRank = Math.max(1, (int) Math.round((800.0 - Math.min(800.0, cuetScore)) * 100.0));
        Object[][] colleges = {
            {"St. Stephen's College, University of Delhi", "Central University (DU)", "AI", "B.A. / B.Sc. (Hons)", 3500, 42000},
            {"Hindu College, University of Delhi", "Central University (DU)", "AI", "B.A. / B.Sc. / B.Com (Hons)", 4500, 28000},
            {"SRCC, University of Delhi", "Central University (DU)", "AI", "B.Com (Hons) / Economics", 3000, 30000},
            {"Hansraj College, University of Delhi", "Central University (DU)", "AI", "B.Sc. / B.Com (Hons)", 7500, 26000},
            {"Banaras Hindu University (BHU), Varanasi", "Central University", "AI", "B.Sc. / B.A. / B.Com", 14000, 12000},
            {"Jawaharlal Nehru University (JNU), New Delhi", "Central University", "AI", "B.A. (Hons) Languages", 12000, 5000},
            {"Jamia Millia Islamia, New Delhi", "Central University", "AI", "B.A. / B.Sc. / B.Com", 18000, 16000},
            {"University of Allahabad", "Central University", "AI", "B.A. / B.Sc. / B.Com", 26000, 8000},
            {"Pondicherry University", "Central University", "AI", "Integrated M.Sc. / B.A.", 32000, 15000},
            {"Central University of South Bihar", "Central University", "AI", "Integrated B.A. / B.Sc.", 40000, 14000},
            {"NEHU (North-Eastern Hill University), Shillong", "Central University (Northeast)", "AI", "B.A. / B.Sc. / B.Tech", 35000, 12000},
            {"Tezpur University, Assam", "Central University (Northeast)", "AI", "Integrated M.Sc. / B.A.", 28000, 18000},
            {"Assam University, Silchar", "Central University (Northeast)", "AI", "B.A. / B.Sc. / B.Com", 42000, 14000},
            {"Manipur University, Imphal", "Central University (Northeast)", "AI", "B.A. / B.Sc.", 45000, 12000},
            {"Mizoram University, Aizawl", "Central University (Northeast)", "AI", "B.A. / B.Sc. / B.Com", 46000, 13000},
            {"Tripura University, Agartala", "Central University (Northeast)", "AI", "Integrated B.A. / B.Sc.", 48000, 12000},
            {"Sikkim University, Gangtok", "Central University (Northeast)", "AI", "B.A. / B.Sc.", 44000, 13000},
            {"University of Hyderabad", "Central University", "AI", "Integrated M.A. / M.Sc.", 11000, 14000},
            {"Aligarh Muslim University (AMU)", "Central University", "AI", "B.A. / B.Sc. / B.Com", 16000, 15000}
        };
        outputStaticExamJson("Java CUET UG Predictor (Central Universities)", pseudoRank, seatType, state, annualBudget, colleges);
    }

    private static void outputStaticExamJson(String engineName, int rank, String seatType, String state, double annualBudget, Object[][] rows) {
        List<CollegeMatch> safe = new ArrayList<>();
        List<CollegeMatch> realistic = new ArrayList<>();
        List<CollegeMatch> dream = new ArrayList<>();

        int idx = 1;
        for (Object[] r : rows) {
            int closing = (int) r[4];
            String tier = classifyTier(rank, Math.max(1, closing / 2), closing);
            if (tier == null) continue;
            CollegeMatch m = new CollegeMatch();
            m.id = "EXAM-" + (idx++);
            m.name = (String) r[0];
            m.type = (String) r[1];
            m.quota = (String) r[2];
            m.branch = (String) r[3];
            m.seatType = seatType;
            m.openingRank = Math.max(1, closing / 2);
            m.closingRank = closing;
            m.estimatedRank = rank;
            m.tier = tier;
            m.marginPercent = Math.round(((double) (closing - rank) / closing) * 1000.0) / 10.0;
            m.annualTuition = (int) r[5];
            m.annualHostel = 45000;
            if ("SAFE".equals(tier)) safe.add(m);
            else if ("REALISTIC".equals(tier)) realistic.add(m);
            else dream.add(m);
        }

        StringBuilder sb = new StringBuilder();
        sb.append("{");
        sb.append("\"engine\":\"").append(escapeJson(engineName)).append("\",");
        sb.append("\"estimatedCrlRank\":").append(rank).append(",");
        sb.append("\"effectiveCategoryRank\":").append(rank).append(",");
        sb.append("\"seatType\":\"").append(escapeJson(seatType)).append("\",");
        sb.append("\"state\":\"").append(escapeJson(state)).append("\",");
        sb.append("\"annualBudget\":").append((long) annualBudget).append(",");
        sb.append("\"tiers\":{");
        sb.append("\"DREAM\":").append(toJsonArray(dream)).append(",");
        sb.append("\"REALISTIC\":").append(toJsonArray(realistic)).append(",");
        sb.append("\"SAFE\":").append(toJsonArray(safe));
        sb.append("}}");
        System.out.println(sb.toString());
    }

    private static String toJsonArray(List<CollegeMatch> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            CollegeMatch m = list.get(i);
            if (i > 0) sb.append(",");
            sb.append("{");
            sb.append("\"id\":\"").append(escapeJson(m.id)).append("\",");
            sb.append("\"name\":\"").append(escapeJson(m.name)).append("\",");
            sb.append("\"type\":\"").append(escapeJson(m.type)).append("\",");
            sb.append("\"quota\":\"").append(escapeJson(m.quota)).append("\",");
            sb.append("\"branch\":\"").append(escapeJson(m.branch)).append("\",");
            sb.append("\"seatType\":\"").append(escapeJson(m.seatType)).append("\",");
            sb.append("\"openingRank\":").append(m.openingRank).append(",");
            sb.append("\"closingRank\":").append(m.closingRank).append(",");
            sb.append("\"estimatedRank\":").append(m.estimatedRank).append(",");
            sb.append("\"tier\":\"").append(escapeJson(m.tier)).append("\",");
            sb.append("\"margin\":").append(m.marginPercent).append(",");
            sb.append("\"annualTuition\":").append(m.annualTuition).append(",");
            sb.append("\"annualHostel\":").append(m.annualHostel);
            sb.append("}");
        }
        sb.append("]");
        return sb.toString();
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", " ").replace("\r", " ");
    }
}
