#ifndef DSU_H
#define DSU_H

#include <vector>
#include <numeric>
#include <utility>

class DSU {

private:

    std::vector<int> parent;

    std::vector<int> rank;

    int componentCount;

public:

    // Khoi tao DSU

    explicit DSU(int n)
        : parent(n),
          rank(n, 0),
          componentCount(n) {

        std::iota(
            parent.begin(),
            parent.end(),
            0
        );
    }


    // Tim goc cua tap hop

    int find(int x) {

        if (parent[x] != x) {

            parent[x] = find(parent[x]);
        }

        return parent[x];
    }


    // Hop nhat hai tap hop

    bool unite(int u, int v) {

        int rootU = find(u);

        int rootV = find(v);


        // Hai dinh cung tap hop

        if (rootU == rootV) {

            return false;
        }


        // Union by Rank

        if (rank[rootU] < rank[rootV]) {

            std::swap(rootU, rootV);
        }

        parent[rootV] = rootU;

        if (rank[rootU] == rank[rootV]) {

            rank[rootU]++;
        }


        // Giam so luong tap hop

        componentCount--;

        return true;
    }


    // Lay so luong tap hop

    int getComponentCount() const {

        return componentCount;
    }


    // Lay danh sach cac tap hop

    std::vector<std::vector<int>> getComponents() {

        int n = static_cast<int>(
            parent.size()
        );

        std::vector<std::vector<int>> groups(n);

        for (int i = 0; i < n; i++) {

            int root = find(i);

            groups[root].push_back(i);
        }

        std::vector<std::vector<int>> result;

        for (const auto& group : groups) {

            if (!group.empty()) {

                result.push_back(group);
            }
        }

        return result;
    }
};

#endif